import { useState } from 'react'
import { Search, X } from 'lucide-react'
import { useMarketData } from '../../hooks/useMarketData'
import type { Market } from '../../types'

interface MarketSearchProps {
  onMarketSelect: (market: Market, path: Market[]) => void
}

export function MarketSearch({ onMarketSelect }: MarketSearchProps) {
  const [query, setQuery] = useState('')
  const { searchMarkets, getMarketPath } = useMarketData()

  const results = query.length >= 2 ? searchMarkets(query) : []

  const handleSelect = (market: Market) => {
    const path = getMarketPath(market.id)
    onMarketSelect(market, path)
    setQuery('')
  }

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search markets (e.g., 'meal planning', 'anxiety')..."
          className="input-field pl-10 pr-10"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Search Results */}
      {results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 overflow-y-auto z-50">
          <div className="p-2">
            <p className="text-xs text-gray-500 px-2 py-1">
              {results.length} result{results.length !== 1 ? 's' : ''} found
            </p>
            {results.map((market) => (
              <button
                key={market.id}
                onClick={() => handleSelect(market)}
                className="w-full text-left px-3 py-2 rounded-sm hover:bg-indigo-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{market.name}</p>
                    <p className="text-xs text-gray-500">
                      Level {market.level + 1} •{' '}
                      {market.level === 0
                        ? 'Core Market'
                        : market.level === 1
                        ? 'Category'
                        : market.level === 2
                        ? 'Niche'
                        : 'Sub-niche'}
                    </p>
                  </div>
                  {market.metadata?.trending && (
                    <span className="text-xs bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full">
                      🔥 Trending
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* No Results */}
      {query.length >= 2 && results.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg p-4 z-50">
          <p className="text-sm text-gray-600 text-center">
            No markets found for "{query}"
          </p>
        </div>
      )}
    </div>
  )
}
