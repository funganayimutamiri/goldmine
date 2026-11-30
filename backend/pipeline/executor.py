"""Pipeline executor - runs DAG with parallel execution, checkpointing, and resume."""
from __future__ import annotations

import asyncio
import hashlib
import json
import uuid
from datetime import datetime, timezone
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from db.config import async_session
from db.models import PipelineRun, PipelineNodeRun
from services.events import publish_event
from .dag import PipelineDAG, NodeStatus, create_goldmine_pipeline
from .model_router import get_model_id, estimate_cost


class PipelineExecutor:
    """Executes a pipeline DAG with parallel dispatch, checkpointing, and resume."""

    def __init__(
        self,
        project_id: str,
        dag: PipelineDAG | None = None,
        resume_run_id: str | None = None,
    ):
        self.project_id = project_id
        self.dag = dag or create_goldmine_pipeline()
        self.resume_run_id = resume_run_id

        # Runtime state
        self.run_id: str | None = None
        self.node_results: dict[str, Any] = {}
        self.node_statuses: dict[str, NodeStatus] = {}
        self.total_cost: float = 0.0
        self.cancelled = False

    async def execute(self, initial_input: dict | None = None) -> dict:
        """Execute the full pipeline. Returns final results."""

        # Create or resume pipeline run
        async with async_session() as session:
            if self.resume_run_id:
                # Resumed runs reuse the input they were started with
                initial_input = await self._load_checkpoint(session)
            else:
                await self._create_run(session, initial_input)

        # Get execution levels (topological sort)
        levels = self.dag.topological_sort()

        # Execute level by level
        for level in levels:
            if self.cancelled:
                break

            # Filter out already-completed nodes (for resume)
            nodes_to_run = [
                name for name in level
                if self.node_statuses.get(name) != NodeStatus.COMPLETED
            ]

            if not nodes_to_run:
                continue

            # Run all nodes at this level in parallel
            tasks = [
                self._execute_node(name, initial_input or {})
                for name in nodes_to_run
            ]
            results = await asyncio.gather(*tasks, return_exceptions=True)

            # Check for blocking failures
            for name, result in zip(nodes_to_run, results):
                if isinstance(result, Exception):
                    node = self.dag.nodes[name]
                    if not node.optional:
                        # Non-optional node failed — stop pipeline
                        await self._update_run_status("failed")
                        return {
                            "status": "failed",
                            "run_id": self.run_id,
                            "error": f"Node '{name}' failed: {result}",
                            "results": self.node_results,
                            "cost_usd": self.total_cost,
                        }

        # All done
        status = "cancelled" if self.cancelled else "completed"
        await self._update_run_status(status)

        return {
            "status": status,
            "run_id": self.run_id,
            "results": self.node_results,
            "cost_usd": self.total_cost,
        }

    async def cancel(self):
        """Cancel the running pipeline."""
        self.cancelled = True
        await self._update_run_status("cancelled")

    async def _execute_node(
        self,
        node_name: str,
        pipeline_input: dict,
    ) -> Any:
        """Execute a single pipeline node."""
        node = self.dag.nodes[node_name]

        # Gather inputs from dependencies
        node_input = {
            "pipeline": pipeline_input,
            "dependencies": {
                dep: self.node_results.get(dep)
                for dep in node.dependencies
                if dep in self.node_results
            },
        }

        # Check input hash for incremental re-runs
        input_hash = self._hash_input(node_input)

        # Update status
        self.node_statuses[node_name] = NodeStatus.RUNNING
        await self._update_node_status(node_name, NodeStatus.RUNNING, input_hash=input_hash)
        await self._publish_node_update(node_name, "running")

        try:
            # Import and call the handler function
            handler = self._resolve_handler(node.handler)
            model_id = get_model_id(node.model)

            result = await asyncio.wait_for(
                handler(node_input, model_id),
                timeout=node.timeout,
            )

            # Track costs
            tokens_used = result.get("_tokens", 0) if isinstance(result, dict) else 0
            cost = estimate_cost(node.model, tokens_used // 2, tokens_used // 2)
            self.total_cost += cost

            # Store result
            self.node_results[node_name] = result
            self.node_statuses[node_name] = NodeStatus.COMPLETED

            await self._update_node_status(
                node_name,
                NodeStatus.COMPLETED,
                output=result,
                tokens=tokens_used,
                cost=cost,
                model_used=model_id,
            )
            await self._publish_node_update(node_name, "completed", result)

            return result

        except asyncio.TimeoutError:
            self.node_statuses[node_name] = NodeStatus.FAILED
            error = f"Timeout after {node.timeout}s"
            await self._update_node_status(node_name, NodeStatus.FAILED, error=error)
            await self._publish_node_update(node_name, "failed", error=error)
            raise

        except Exception as e:
            # Try fallback strategies
            for strategy in node.fallback_strategies:
                try:
                    fallback_handler = self._resolve_handler(
                        f"pipeline.handlers.{strategy}"
                    )
                    result = await fallback_handler(node_input, get_model_id("haiku"))

                    self.node_results[node_name] = result
                    self.node_statuses[node_name] = NodeStatus.COMPLETED

                    await self._update_node_status(
                        node_name,
                        NodeStatus.COMPLETED,
                        output=result,
                        strategy_used=strategy,
                    )
                    await self._publish_node_update(node_name, "completed", result)
                    return result

                except Exception:
                    continue

            # All strategies failed
            self.node_statuses[node_name] = NodeStatus.FAILED
            await self._update_node_status(node_name, NodeStatus.FAILED, error=str(e))
            await self._publish_node_update(node_name, "failed", error=str(e))
            raise

    def _resolve_handler(self, handler_path: str):
        """Import a handler function from its dotted path."""
        parts = handler_path.rsplit(".", 1)
        module_path = parts[0]
        func_name = parts[1]

        import importlib
        module = importlib.import_module(module_path)
        return getattr(module, func_name)

    def _hash_input(self, input_data: dict) -> str:
        """Create a hash of the node's input for change detection."""
        serialized = json.dumps(input_data, sort_keys=True, default=str)
        return hashlib.sha256(serialized.encode()).hexdigest()[:16]

    # ── Database persistence ─────────────────────────────────────

    async def _create_run(self, session: AsyncSession, config: dict | None):
        """Create a new pipeline run in the database."""
        run = PipelineRun(
            id=uuid.uuid4(),
            project_id=uuid.UUID(self.project_id),
            status="running",
            config_json=config,
            started_at=datetime.now(timezone.utc),
        )
        session.add(run)
        await session.commit()
        self.run_id = str(run.id)

        # Initialize node statuses
        for name in self.dag.nodes:
            self.node_statuses[name] = NodeStatus.PENDING

    async def _load_checkpoint(self, session: AsyncSession) -> dict:
        """Load a previous run's state for resume. Returns the run's original input."""
        from sqlalchemy import select

        run = await session.get(PipelineRun, uuid.UUID(self.resume_run_id))
        if not run:
            raise ValueError(f"Pipeline run {self.resume_run_id} not found")

        self.run_id = str(run.id)

        # Load completed node results
        result = await session.execute(
            select(PipelineNodeRun).where(
                PipelineNodeRun.pipeline_run_id == run.id
            )
        )
        for node_run in result.scalars():
            if node_run.status == "completed":
                self.node_statuses[node_run.node_name] = NodeStatus.COMPLETED
                self.node_results[node_run.node_name] = node_run.output_json
                self.total_cost += node_run.cost_usd
            else:
                self.node_statuses[node_run.node_name] = NodeStatus.PENDING

        # Update run status back to running
        run.status = "running"
        await session.commit()
        return run.config_json or {}

    async def _update_run_status(self, status: str):
        async with async_session() as session:
            run = await session.get(PipelineRun, uuid.UUID(self.run_id))
            if run:
                run.status = status
                run.cost_usd = self.total_cost
                if status in ("completed", "failed", "cancelled"):
                    run.completed_at = datetime.now(timezone.utc)
                await session.commit()

    async def _update_node_status(
        self,
        node_name: str,
        status: NodeStatus,
        input_hash: str | None = None,
        output: Any = None,
        error: str | None = None,
        tokens: int = 0,
        cost: float = 0.0,
        model_used: str | None = None,
        strategy_used: str | None = None,
    ):
        async with async_session() as session:
            from sqlalchemy import select

            # Find or create node run
            result = await session.execute(
                select(PipelineNodeRun).where(
                    PipelineNodeRun.pipeline_run_id == uuid.UUID(self.run_id),
                    PipelineNodeRun.node_name == node_name,
                )
            )
            node_run = result.scalar_one_or_none()

            now = datetime.now(timezone.utc)

            if node_run:
                node_run.status = status.value
                if output is not None:
                    node_run.output_json = output if isinstance(output, dict) else {"result": output}
                if error:
                    node_run.error = error
                node_run.tokens_used = tokens
                node_run.cost_usd = cost
                if model_used:
                    node_run.model_used = model_used
                if strategy_used:
                    node_run.strategy_used = strategy_used
                if status == NodeStatus.COMPLETED or status == NodeStatus.FAILED:
                    node_run.completed_at = now
            else:
                node_run = PipelineNodeRun(
                    id=uuid.uuid4(),
                    pipeline_run_id=uuid.UUID(self.run_id),
                    node_name=node_name,
                    status=status.value,
                    input_hash=input_hash,
                    output_json=output if isinstance(output, dict) else None,
                    error=error,
                    tokens_used=tokens,
                    cost_usd=cost,
                    model_used=model_used,
                    strategy_used=strategy_used,
                    started_at=now if status == NodeStatus.RUNNING else None,
                    completed_at=now if status in (NodeStatus.COMPLETED, NodeStatus.FAILED) else None,
                )
                session.add(node_run)

            await session.commit()

    async def _publish_node_update(
        self,
        node_name: str,
        status: str,
        result: Any = None,
        error: str | None = None,
    ):
        await publish_event(self.project_id, "pipeline_update", {
            "run_id": self.run_id,
            "node": node_name,
            "status": status,
            "result": result if isinstance(result, (dict, type(None))) else str(result),
            "error": error,
            "total_cost": self.total_cost,
        })
