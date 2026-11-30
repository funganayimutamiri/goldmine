import { memo } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { ChevronRight, TrendingUp, BarChart3 } from 'lucide-react'
import type { Market } from '../../types'

interface MarketNodeData {
  market: Market
  isExpanded: boolean
  isSelected: boolean
  hasSelection: boolean
  onToggle: (marketId: string) => void
  onSelect: (market: Market) => void
}

export const MarketNode = memo(({ data }: NodeProps<MarketNodeData>) => {
  const { market, isExpanded, isSelected, hasSelection, onToggle, onSelect } = data

  // Determine node styling based on level
  const getLevelStyles = () => {
    switch (market.level) {
      case 0: // Core Market
        return {
          bg: 'bg-white',
          borderWidth: '4px',
          text: 'text-xl font-bold',
          padding: 'px-6 py-4',
          shadow: 'shadow-xl',
          minWidth: 'min-w-[280px]',
        }
      case 1: // Category
        return {
          bg: 'bg-white',
          borderWidth: '2px',
          text: 'text-lg font-semibold',
          padding: 'px-5 py-3',
          shadow: 'shadow-lg',
          minWidth: 'min-w-[260px]',
        }
      case 2: // Niche
        return {
          bg: 'bg-white',
          borderWidth: '2px',
          text: 'text-base font-medium',
          padding: 'px-4 py-2',
          shadow: 'shadow-md',
          minWidth: 'min-w-[240px]',
        }
      case 3: // Sub-niche
        return {
          bg: 'bg-gray-50',
          borderWidth: '1px',
          text: 'text-sm',
          padding: 'px-3 py-2',
          shadow: 'shadow-sm',
          minWidth: 'min-w-[220px]',
        }
      default:
        return {
          bg: 'bg-white',
          borderWidth: '1px',
          text: 'text-base',
          padding: 'px-4 py-2',
          shadow: 'shadow-md',
          minWidth: 'min-w-[240px]',
        }
    }
  }

  const styles = getLevelStyles()
  const hasChildren = market.children && market.children.length > 0

  // Get border color based on market color
  const getBorderColor = () => {
    if (market.color) return market.color
    return market.level === 0 ? '#6366f1' : '#d1d5db'
  }

  return (
    <div
      className={`${styles.bg} ${styles.padding} ${styles.shadow} ${styles.minWidth} rounded-lg transition-shadow hover:shadow-2xl cursor-pointer ${hasSelection && !isSelected ? 'mindmap-node-dimmed' : ''} ${isSelected ? 'mindmap-node-selected' : ''}`}
      style={{
        border: `${styles.borderWidth} solid ${getBorderColor()}`,
      }}
      onClick={() => onSelect(market)}
    >
      {/* Input handle for parent connections */}
      {market.level > 0 && (
        <Handle
          type="target"
          position={Position.Left}
          className="w-3 h-3 bg-indigo-500!"
        />
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          {/* Market Name */}
          <div className={`${styles.text} text-gray-900 mb-1`}>
            {market.name}
          </div>

          {/* Market Level Badge */}
          <div className="text-xs text-gray-500 mb-2">
            {market.level === 0 && 'Core Market'}
            {market.level === 1 && 'Category'}
            {market.level === 2 && 'Niche'}
            {market.level === 3 && 'Sub-niche'}
          </div>

          {/* Metadata Badges */}
          {market.metadata && (
            <div className="flex flex-wrap gap-1 mt-2">
              {market.metadata.trending && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-orange-100 text-orange-800 text-xs font-medium rounded-full">
                  <TrendingUp size={10} />
                  Trending
                </span>
              )}

              {market.metadata.searchVolumeTier && (
                <span
                  className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                    market.metadata.searchVolumeTier === 'high'
                      ? 'bg-green-100 text-green-800'
                      : market.metadata.searchVolumeTier === 'medium'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <BarChart3 size={10} className="inline mr-1" />
                  {market.metadata.searchVolumeTier}
                </span>
              )}

              {market.metadata.competition && (
                <span
                  className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                    market.metadata.competition === 'low'
                      ? 'bg-green-100 text-green-800'
                      : market.metadata.competition === 'medium'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {market.metadata.competition} comp
                </span>
              )}
            </div>
          )}
        </div>

        {/* Expand/Collapse Toggle */}
        {hasChildren && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onToggle(market.id)
            }}
            className="shrink-0 p-1 hover:bg-gray-100 rounded-sm transition-colors"
            aria-label={isExpanded ? 'Collapse' : 'Expand'}
          >
            <ChevronRight
              size={20}
              className={`text-gray-600 transition-transform ${
                isExpanded ? 'rotate-90' : ''
              }`}
            />
          </button>
        )}
      </div>

      {/* Output handle for child connections */}
      {hasChildren && (
        <Handle
          type="source"
          position={Position.Right}
          className="w-3 h-3 bg-indigo-500!"
        />
      )}
    </div>
  )
})

MarketNode.displayName = 'MarketNode'
