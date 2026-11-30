import { useState } from 'react'
import { useJourneyStore } from '../../../stores/journeyStore'
import { QuickSelect } from '../../market-browser/QuickSelect'
import { MarketSearch } from '../../market-browser/MarketSearch'
import { MarketMindMap } from '../../market-browser/MarketMindMap'
import { ChevronRight, Grid3x3, Search, Map } from 'lucide-react'
import type { Market } from '../../../types'

type BrowseMode = 'quick' | 'search' | 'mindmap'

export function MarketExplorationStep() {
  const selectedMarket = useJourneyStore((s) => s.selectedMarket)
  const setSelectedMarket = useJourneyStore((s) => s.setSelectedMarket)
  const [browseMode, setBrowseMode] = useState<BrowseMode>('quick')
  const [selectedPath, setSelectedPath] = useState<Market[]>([])
  const [selectedMarketData, setSelectedMarketData] = useState<Market | null>(null)

  const handleMarketSelect = (market: Market, path: Market[]) => {
    setSelectedMarketData(market)
    setSelectedPath(path)
    setSelectedMarket(market.name) // Store name in Zustand for backward compatibility
  }

  return (
    <div className="space-y-6">
      <p className="text-gray-600">
        Browse 150+ niches across Health, Wealth and Relationships and pick one to explore. You can
        change it at any time.
      </p>

      {/* Market chosen earlier (or typed in when starting with an idea) */}
      {selectedMarket && !selectedMarketData && (
        <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
          <h4 className="text-sm font-semibold text-gray-700 mb-1">Your current market</h4>
          <p className="text-lg text-indigo-600 font-medium">{selectedMarket}</p>
          <p className="text-sm text-gray-600 mt-1">Pick another below to change it.</p>
        </div>
      )}

      {/* Browse Mode Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-1">
          <button
            onClick={() => setBrowseMode('quick')}
            className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors ${
              browseMode === 'quick'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Grid3x3 size={18} />
            Quick Select
          </button>

          <button
            onClick={() => setBrowseMode('search')}
            className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors ${
              browseMode === 'search'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Search size={18} />
            Search
          </button>

          <button
            onClick={() => setBrowseMode('mindmap')}
            className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors ${
              browseMode === 'mindmap'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Map size={18} />
            Mind Map
          </button>
        </div>
      </div>

      {/* Browse Interface */}
      <div className="mt-6">
        {browseMode === 'quick' && (
          <QuickSelect
            onMarketSelect={handleMarketSelect}
            selectedMarket={selectedMarketData}
          />
        )}

        {browseMode === 'search' && (
          <div>
            <MarketSearch onMarketSelect={handleMarketSelect} />
            {selectedMarketData && (
              <div className="mt-6 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-1">Selected Market:</h4>
                <p className="text-lg text-indigo-600 font-medium">{selectedMarketData.name}</p>
              </div>
            )}
          </div>
        )}

        {browseMode === 'mindmap' && (
          <MarketMindMap
            onMarketSelect={handleMarketSelect}
            selectedMarket={selectedMarketData}
          />
        )}
      </div>

      {/* Selected Market Breadcrumb */}
      {selectedPath.length > 0 && (
        <div className="mt-6 p-4 bg-linear-to-r from-indigo-50 to-purple-50 border-2 border-indigo-300 rounded-lg">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Your Market Path:</h4>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {selectedPath.map((market, index) => (
              <div key={market.id} className="flex items-center gap-2">
                <span
                  className={`${
                    index === selectedPath.length - 1
                      ? 'font-bold text-indigo-600 text-lg'
                      : 'text-gray-600'
                  }`}
                >
                  {market.name}
                </span>
                {index < selectedPath.length - 1 && (
                  <ChevronRight size={16} className="text-gray-400" />
                )}
              </div>
            ))}
          </div>

          {/* Market Metadata */}
          {selectedMarketData?.metadata && (
            <div className="mt-3 flex flex-wrap gap-2">
              {selectedMarketData.metadata.trending && (
                <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-medium rounded-full">
                  🔥 Trending
                </span>
              )}
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full ${
                  selectedMarketData.metadata.searchVolumeTier === 'high'
                    ? 'bg-green-100 text-green-800'
                    : selectedMarketData.metadata.searchVolumeTier === 'medium'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {selectedMarketData.metadata.searchVolumeTier.toUpperCase()} search volume
              </span>
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full ${
                  selectedMarketData.metadata.competition === 'low'
                    ? 'bg-green-100 text-green-800'
                    : selectedMarketData.metadata.competition === 'medium'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {selectedMarketData.metadata.competition.toUpperCase()} competition
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
