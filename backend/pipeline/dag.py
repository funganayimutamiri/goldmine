"""Pipeline DAG definition and topological ordering."""

from dataclasses import dataclass, field
from enum import Enum


class NodeStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    SKIPPED = "skipped"
    CANCELLED = "cancelled"


@dataclass
class PipelineNode:
    """A single node in the pipeline DAG."""
    name: str
    handler: str  # dotted path to async handler function
    dependencies: list[str] = field(default_factory=list)
    model: str = "sonnet"  # haiku | sonnet | opus
    timeout: int = 120  # seconds
    retries: int = 2
    fallback_strategies: list[str] = field(default_factory=list)
    optional: bool = False  # if True, failure doesn't block downstream


@dataclass
class PipelineDAG:
    """Directed Acyclic Graph of pipeline nodes."""
    nodes: dict[str, PipelineNode] = field(default_factory=dict)

    def add_node(self, node: PipelineNode):
        self.nodes[node.name] = node

    def topological_sort(self) -> list[list[str]]:
        """Return nodes in topological order, grouped by execution level.
        Nodes at the same level can run in parallel."""
        in_degree: dict[str, int] = {name: 0 for name in self.nodes}
        for node in self.nodes.values():
            for dep in node.dependencies:
                if dep in in_degree:
                    in_degree[node.name] += 1

        levels: list[list[str]] = []
        remaining = set(self.nodes.keys())

        while remaining:
            # Find all nodes with no remaining dependencies
            ready = [
                name for name in remaining
                if in_degree[name] == 0
            ]

            if not ready:
                raise ValueError(
                    f"Cycle detected in pipeline DAG. Remaining: {remaining}"
                )

            levels.append(ready)

            # Remove these nodes and update in-degrees
            for name in ready:
                remaining.remove(name)
                for node in self.nodes.values():
                    if name in node.dependencies and node.name in remaining:
                        in_degree[node.name] -= 1

        return levels

    def get_downstream(self, node_name: str) -> set[str]:
        """Get all nodes that depend (directly or indirectly) on the given node."""
        downstream: set[str] = set()
        queue = [node_name]

        while queue:
            current = queue.pop()
            for node in self.nodes.values():
                if current in node.dependencies and node.name not in downstream:
                    downstream.add(node.name)
                    queue.append(node.name)

        return downstream

    def validate(self) -> list[str]:
        """Validate the DAG. Returns list of errors (empty = valid)."""
        errors: list[str] = []

        # Check for missing dependencies
        for node in self.nodes.values():
            for dep in node.dependencies:
                if dep not in self.nodes:
                    errors.append(f"Node '{node.name}' depends on missing node '{dep}'")

        # Check for cycles
        try:
            self.topological_sort()
        except ValueError as e:
            errors.append(str(e))

        return errors


# ============================================================================
# DEFAULT GOLDMINE PIPELINE
# ============================================================================

def create_goldmine_pipeline() -> PipelineDAG:
    """Create the standard Goldmine pipeline DAG.

    Flow:
      market_expand → pain_points → business_ideas → landing_page

    Research is supplied by the user (pipeline input "research_notes");
    the pipeline never fetches third-party data itself.
    """
    dag = PipelineDAG()

    dag.add_node(PipelineNode(
        name="market_expand",
        handler="pipeline.handlers.expand_market",
        model="sonnet",
        timeout=60,
    ))

    dag.add_node(PipelineNode(
        name="pain_points",
        handler="pipeline.handlers.extract_pain_points",
        dependencies=["market_expand"],  # uses the selected market as context
        model="sonnet",
        timeout=90,
    ))

    dag.add_node(PipelineNode(
        name="business_ideas",
        handler="pipeline.handlers.generate_business_ideas",
        dependencies=["pain_points"],
        model="sonnet",
        timeout=90,
    ))

    dag.add_node(PipelineNode(
        name="landing_page",
        handler="pipeline.handlers.generate_landing_page",
        dependencies=["business_ideas", "pain_points"],
        model="sonnet",
        timeout=120,
    ))

    return dag
