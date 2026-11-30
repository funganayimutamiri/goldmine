import { useCallback, useEffect, useMemo, useState } from 'react'
import ReactFlow, {
  Node,
  Edge,
  Background,
  Controls,
  Position,
  MarkerType,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { Play, RotateCcw, DollarSign } from 'lucide-react'
import { apiClient } from '../../services/api/client'
import { useEventSource } from '../../hooks/useEventSource'

interface PipelineNodeDef {
  name: string
  model: string
  timeout: number
  dependencies: string[]
  optional: boolean
  fallback_strategies: string[]
}

interface NodeRunStatus {
  name: string
  status: string
  model_used: string | null
  tokens_used: number
  cost_usd: number
  error: string | null
}

interface PipelineViewProps {
  projectId: string
  marketInput: string
  selectedMarket?: string
  researchNotes: string
}

// Node positions by pipeline level
const NODE_POSITIONS: Record<string, { x: number; y: number }> = {
  market_expand: { x: 250, y: 0 },
  pain_points: { x: 250, y: 150 },
  business_ideas: { x: 250, y: 300 },
  landing_page: { x: 250, y: 450 },
}

const STATUS_COLORS: Record<string, string> = {
  pending: '#6b7280',    // gray
  running: '#3b82f6',    // blue
  completed: '#22c55e',  // green
  failed: '#ef4444',     // red
  skipped: '#a855f7',    // purple
  cancelled: '#f59e0b',  // amber
}

const MODEL_LABELS: Record<string, string> = {
  haiku: 'Haiku',
  sonnet: 'Sonnet',
  opus: 'Opus',
}

function getNodeStyle(status: string) {
  const color = STATUS_COLORS[status] || STATUS_COLORS.pending
  const isAnimating = status === 'running'

  return {
    background: `${color}15`,
    border: `2px solid ${color}`,
    borderRadius: '12px',
    padding: '12px 16px',
    minWidth: '160px',
    textAlign: 'center' as const,
    boxShadow: isAnimating ? `0 0 20px ${color}40` : 'none',
    transition: 'all 0.3s ease',
  }
}

export function PipelineView({ projectId, marketInput, selectedMarket, researchNotes }: PipelineViewProps) {
  const [dagDef, setDagDef] = useState<PipelineNodeDef[]>([])
  const [nodeStatuses, setNodeStatuses] = useState<Record<string, NodeRunStatus>>({})
  const [isRunning, setIsRunning] = useState(false)
  const [totalCost, setTotalCost] = useState(0)
  const [runId, setRunId] = useState<string | null>(null)

  const { on } = useEventSource(projectId)

  // Fetch DAG definition
  useEffect(() => {
    apiClient.get('/pipeline/dag').then(({ data }) => {
      setDagDef(data.nodes)
    }).catch(console.error)
  }, [])

  // Listen for pipeline updates via SSE
  useEffect(() => {
    return on('pipeline_update', (data: unknown) => {
      const update = data as {
        node: string
        status: string
        run_id: string
        total_cost: number
        error?: string
      }

      setRunId(update.run_id)
      setTotalCost(update.total_cost)

      setNodeStatuses(prev => ({
        ...prev,
        [update.node]: {
          name: update.node,
          status: update.status,
          model_used: null,
          tokens_used: 0,
          cost_usd: 0,
          error: update.error || null,
        },
      }))

      // Check if pipeline is done
      if (['completed', 'failed', 'cancelled'].includes(update.status)) {
        // Could be final node — check all
        const allDone = dagDef.every(n =>
          ['completed', 'failed', 'skipped', 'cancelled'].includes(
            update.node === n.name ? update.status : (nodeStatuses[n.name]?.status || 'pending')
          )
        )
        if (allDone) setIsRunning(false)
      }
    })
  }, [on, dagDef, nodeStatuses])

  // Build ReactFlow nodes
  const flowNodes: Node[] = useMemo(() => {
    return dagDef.map(nodeDef => {
      const status = nodeStatuses[nodeDef.name]?.status || 'pending'
      const pos = NODE_POSITIONS[nodeDef.name] || { x: 250, y: 0 }

      return {
        id: nodeDef.name,
        position: pos,
        data: {
          label: (
            <div>
              <div className="font-semibold text-sm text-white">
                {nodeDef.name.replace(/_/g, ' ')}
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {MODEL_LABELS[nodeDef.model] || nodeDef.model}
                {nodeDef.optional && ' (optional)'}
              </div>
              {status === 'running' && (
                <div className="mt-1">
                  <div className="w-full h-1 bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full animate-pulse" style={{ width: '60%' }} />
                  </div>
                </div>
              )}
              {status === 'failed' && nodeStatuses[nodeDef.name]?.error && (
                <div className="text-xs text-red-400 mt-1 truncate max-w-[140px]">
                  {nodeStatuses[nodeDef.name].error}
                </div>
              )}
            </div>
          ),
        },
        style: getNodeStyle(status),
        sourcePosition: Position.Bottom,
        targetPosition: Position.Top,
      }
    })
  }, [dagDef, nodeStatuses])

  // Build ReactFlow edges
  const flowEdges: Edge[] = useMemo(() => {
    const edges: Edge[] = []
    for (const node of dagDef) {
      for (const dep of node.dependencies) {
        const sourceStatus = nodeStatuses[dep]?.status || 'pending'
        const edgeColor = sourceStatus === 'completed' ? '#22c55e' : '#4b5563'

        edges.push({
          id: `${dep}-${node.name}`,
          source: dep,
          target: node.name,
          animated: sourceStatus === 'running',
          style: { stroke: edgeColor, strokeWidth: 2 },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: edgeColor,
          },
        })
      }
    }
    return edges
  }, [dagDef, nodeStatuses])

  // Start pipeline
  const handleStart = useCallback(async () => {
    setIsRunning(true)
    setNodeStatuses({})
    setTotalCost(0)

    try {
      await apiClient.post(`/projects/${projectId}/pipeline/run`, {
        market_input: marketInput,
        selected_market: selectedMarket,
        research_notes: researchNotes,
      })
    } catch (error) {
      console.error('Failed to start pipeline:', error)
      setIsRunning(false)
    }
  }, [projectId, marketInput, selectedMarket, researchNotes])

  // Resume pipeline
  const handleResume = useCallback(async () => {
    if (!runId) return
    setIsRunning(true)

    try {
      await apiClient.post(`/projects/${projectId}/pipeline/resume`, {
        run_id: runId,
      })
    } catch (error) {
      console.error('Failed to resume pipeline:', error)
      setIsRunning(false)
    }
  }, [projectId, runId])

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <div>
          <h3 className="text-lg font-semibold text-white">Pipeline</h3>
          <p className="text-sm text-gray-400">
            {isRunning ? 'Running...' : 'Ready to execute'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {totalCost > 0 && (
            <div className="flex items-center gap-1 text-sm text-gray-400">
              <DollarSign size={14} />
              <span>${totalCost.toFixed(4)}</span>
            </div>
          )}

          {runId && !isRunning && (
            <button
              onClick={handleResume}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm"
            >
              <RotateCcw size={16} />
              Resume
            </button>
          )}

          <button
            onClick={handleStart}
            disabled={isRunning || !marketInput}
            className="flex items-center gap-2 px-4 py-2 bg-yellow-400 text-gray-900 font-semibold rounded-lg hover:bg-yellow-300 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play size={16} />
            {isRunning ? 'Running...' : 'Run Full Pipeline'}
          </button>
        </div>
      </div>

      {/* DAG Visualization */}
      <div style={{ height: 500 }}>
        <ReactFlow
          nodes={flowNodes}
          edges={flowEdges}
          fitView
          attributionPosition="bottom-left"
          proOptions={{ hideAttribution: true }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
        >
          <Background color="#374151" gap={20} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  )
}
