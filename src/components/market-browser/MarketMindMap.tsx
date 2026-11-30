import { useState, useCallback, useEffect, useMemo } from 'react'
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  MarkerType,
  Position,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { useMarketData } from '../../hooks/useMarketData'
import { MarketNode } from './MarketNode'
import type { Market } from '../../types'
import { Maximize2, Minimize2 } from 'lucide-react'

interface MarketMindMapProps {
  onMarketSelect: (market: Market, path: Market[]) => void
  selectedMarket?: Market | null
}

interface NodeDimensions {
  width: number
  height: number
}

const nodeTypes = {
  marketNode: MarketNode,
}

// Spacing configuration for tree layout
const LEVEL_SPACING = 400 // Horizontal spacing between levels
const NODE_SPACING = 180 // Vertical spacing between sibling nodes

// Calculate node dimensions based on level and content
const getNodeDimensions = (market: Market): NodeDimensions => {
  // Base dimensions vary by level
  const baseDimensions = {
    0: { width: 280, height: 100 }, // Core markets - largest
    1: { width: 260, height: 85 },  // Categories
    2: { width: 240, height: 70 },  // Niches
    3: { width: 220, height: 60 },  // Sub-niches - smallest
  }

  const base = baseDimensions[market.level as keyof typeof baseDimensions] || baseDimensions[3]

  // Add extra height if market has metadata (badges)
  const hasMetadata = market.metadata && (
    market.metadata.searchVolumeTier !== undefined ||
    market.metadata.competition !== undefined ||
    market.metadata.trending
  )

  const metadataHeight = hasMetadata ? 30 : 0

  return {
    width: base.width,
    height: base.height + metadataHeight,
  }
}

export function MarketMindMap({ onMarketSelect, selectedMarket }: MarketMindMapProps) {
  const { coreMarkets, getMarketPath } = useMarketData()
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set())
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Toggle node expansion
  const handleToggle = useCallback((marketId: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev)
      if (next.has(marketId)) {
        next.delete(marketId)
      } else {
        next.add(marketId)
      }
      return next
    })
  }, [])

  // Handle market selection
  const handleSelect = useCallback(
    (market: Market) => {
      const path = getMarketPath(market.id)
      onMarketSelect(market, path)
    },
    [getMarketPath, onMarketSelect]
  )

  // Step 1: Calculate vertical position using ONLY static dimensions (no nodes dependency)
  const calculateYPosition = useCallback(
    (siblings: Market[], index: number, level: number): number => {
      const baseSpacing = NODE_SPACING
      const levelMultiplier = level === 0 ? 3 : level === 1 ? 2 : 1.5

      // Use deterministic static dimensions — no measured DOM heights
      const getHeight = (market: Market): number => {
        return getNodeDimensions(market).height
      }

      // Calculate total height for centering all siblings
      let totalHeight = 0
      for (let i = 0; i < siblings.length; i++) {
        totalHeight += getHeight(siblings[i])
        if (i < siblings.length - 1) {
          totalHeight += baseSpacing * levelMultiplier
        }
      }

      const startY = -totalHeight / 2

      // Calculate position for current node by summing previous heights
      let currentY = startY
      for (let j = 0; j < index; j++) {
        currentY += getHeight(siblings[j]) + (baseSpacing * levelMultiplier)
      }

      // Center the node vertically
      return currentY + getHeight(siblings[index]) / 2
    },
    [] // Pure math — no dependencies
  )

  // Step 3: selectedMarket ID for stable comparison
  const selectedMarketId = selectedMarket?.id ?? null

  // Recursively build nodes and edges from market tree
  const buildNodesAndEdges = useCallback(
    (rootMarkets: Market[]): { nodes: Node[]; edges: Edge[] } => {
      const build = (
        markets: Market[],
        level: number = 0,
        parentId?: string,
        parentColor?: string
      ): { nodes: Node[]; edges: Edge[] } => {
        const result: { nodes: Node[]; edges: Edge[] } = { nodes: [], edges: [] }
        const hasSelection = selectedMarketId !== null

        markets.forEach((market, index) => {
          const isExpanded = expandedNodes.has(market.id)
          const xPosition = level * LEVEL_SPACING
          const yPosition = calculateYPosition(markets, index, level)

          // Inherit color from parent if not defined
          const marketColor = market.color || parentColor || '#6366f1'
          const marketWithColor = { ...market, color: marketColor }

          // Create node
          const node: Node = {
            id: market.id,
            type: 'marketNode',
            position: { x: xPosition, y: yPosition },
            data: {
              market: marketWithColor,
              isExpanded,
              isSelected: market.id === selectedMarketId,
              hasSelection,
              onToggle: handleToggle,
              onSelect: handleSelect,
            },
            sourcePosition: Position.Right,
            targetPosition: Position.Left,
          }

          result.nodes.push(node)

          // Create edge from parent
          if (parentId) {
            const edge: Edge = {
              id: `${parentId}-${market.id}`,
              source: parentId,
              target: market.id,
              type: 'smoothstep',
              animated: false,
              style: {
                stroke: marketColor,
                strokeWidth: level === 1 ? 3 : 2,
              },
              markerEnd: {
                type: MarkerType.ArrowClosed,
                color: marketColor,
              },
            }

            result.edges.push(edge)
          }

          // Recursively add children if expanded
          if (isExpanded && market.children && market.children.length > 0) {
            const childResult = build(
              market.children,
              level + 1,
              market.id,
              marketColor
            )
            result.nodes.push(...childResult.nodes)
            result.edges.push(...childResult.edges)
          }
        })

        return result
      }

      return build(rootMarkets)
    },
    [expandedNodes, selectedMarketId, calculateYPosition, handleToggle, handleSelect]
  )

  // Update nodes and edges when expanded nodes or selection changes
  useEffect(() => {
    const { nodes: newNodes, edges: newEdges } = buildNodesAndEdges(coreMarkets)
    setNodes(newNodes)
    setEdges(newEdges)
  }, [expandedNodes, selectedMarketId, coreMarkets, buildNodesAndEdges, setNodes, setEdges])

  // Expand all core markets by default on mount
  useEffect(() => {
    const coreIds = coreMarkets.map((m) => m.id)
    setExpandedNodes(new Set(coreIds))
  }, []) // Only run once on mount

  // Step 7: Memoize default edge options
  const defaultEdgeOptions = useMemo(() => ({
    type: 'smoothstep',
    animated: false,
  }), [])

  const expandAll = useCallback(() => {
    const allIds = new Set<string>()
    const traverse = (markets: Market[]) => {
      markets.forEach((market) => {
        if (market.children && market.children.length > 0) {
          allIds.add(market.id)
          traverse(market.children)
        }
      })
    }
    traverse(coreMarkets)
    setExpandedNodes(allIds)
  }, [coreMarkets])

  const collapseAll = useCallback(() => {
    // Keep only core markets expanded
    const coreIds = coreMarkets.map((m) => m.id)
    setExpandedNodes(new Set(coreIds))
  }, [coreMarkets])

  return (
    <div
      className={`relative ${
        isFullscreen
          ? 'fixed inset-0 z-50 bg-white'
          : 'h-[600px] border-2 border-gray-300 rounded-lg'
      }`}
    >
      {/* Controls */}
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <button
          onClick={expandAll}
          className="px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-xs hover:bg-gray-50 text-sm font-medium transition-colors"
        >
          Expand All
        </button>
        <button
          onClick={collapseAll}
          className="px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-xs hover:bg-gray-50 text-sm font-medium transition-colors"
        >
          Collapse All
        </button>
        <button
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-xs hover:bg-gray-50 transition-colors"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>
      </div>

      {/* Legend */}
      <div className="absolute top-4 right-4 z-10 bg-white border border-gray-300 rounded-lg shadow-xs p-3">
        <h4 className="text-xs font-semibold text-gray-700 mb-2">Legend</h4>
        <div className="space-y-1 text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-green-500"></div>
            <span>Health</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-blue-500"></div>
            <span>Wealth</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-purple-500"></div>
            <span>Relationships</span>
          </div>
        </div>
      </div>

      {/* React Flow Canvas */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        fitViewOptions={{
          padding: 0.3,
          includeHiddenNodes: false,
          duration: 300,
        }}
        minZoom={0.1}
        maxZoom={1.5}
        defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
        <Controls />
      </ReactFlow>

      {/* Instructions */}
      {!isFullscreen && (
        <div className="absolute bottom-4 left-4 right-4 bg-indigo-50 border border-indigo-200 rounded-lg p-3 text-sm text-indigo-900">
          <p>
            <strong>Click</strong> on any market to select it. <strong>Click the arrow</strong> to
            expand/collapse children. <strong>Drag</strong> to pan, <strong>scroll</strong> to
            zoom.
          </p>
        </div>
      )}
    </div>
  )
}
