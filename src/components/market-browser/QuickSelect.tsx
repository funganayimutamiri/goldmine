import { useState } from 'react'
import { useMarketData } from '../../hooks/useMarketData'
import type { Market } from '../../types'
import { ChevronDown, Sparkles, TrendingUp } from 'lucide-react'

interface QuickSelectProps {
  onMarketSelect: (market: Market, path: Market[]) => void
  selectedMarket?: Market | null
}

export function QuickSelect({ onMarketSelect, selectedMarket }: QuickSelectProps) {
  const { coreMarkets, getChildrenOf, findMarketById, getMarketPath } = useMarketData()

  const [selectedCoreId, setSelectedCoreId] = useState<string>('')
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('')
  const [selectedNicheId, setSelectedNicheId] = useState<string>('')

  const categories = selectedCoreId ? getChildrenOf(selectedCoreId) : []
  const niches = selectedCategoryId ? getChildrenOf(selectedCategoryId) : []
  const subNiches = selectedNicheId ? getChildrenOf(selectedNicheId) : []

  // Handle core market selection
  const handleCoreChange = (coreId: string) => {
    setSelectedCoreId(coreId)
    setSelectedCategoryId('')
    setSelectedNicheId('')

    const market = findMarketById(coreId)
    if (market && !market.children) {
      const path = getMarketPath(coreId)
      onMarketSelect(market, path)
    }
  }

  // Handle category selection
  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategoryId(categoryId)
    setSelectedNicheId('')

    const market = findMarketById(categoryId)
    if (market) {
      const path = getMarketPath(categoryId)
      onMarketSelect(market, path)
    }
  }

  // Handle niche selection
  const handleNicheChange = (nicheId: string) => {
    setSelectedNicheId(nicheId)

    const market = findMarketById(nicheId)
    if (market) {
      const path = getMarketPath(nicheId)
      onMarketSelect(market, path)
    }
  }

  // Handle sub-niche selection
  const handleSubNicheChange = (subNicheId: string) => {
    const market = findMarketById(subNicheId)
    if (market) {
      const path = getMarketPath(subNicheId)
      onMarketSelect(market, path)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
        <Sparkles size={16} />
        <span>Quick Browse: Select your market in 3 clicks</span>
      </div>

      {/* Core Market Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          1. Choose Core Market
        </label>
        <div className="relative">
          <select
            value={selectedCoreId}
            onChange={(e) => handleCoreChange(e.target.value)}
            className="input-field appearance-none pr-10"
          >
            <option value="">Select a core market...</option>
            {coreMarkets.map((market) => (
              <option key={market.id} value={market.id}>
                {market.name}
              </option>
            ))}
          </select>
          <ChevronDown
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            size={20}
          />
        </div>
      </div>

      {/* Category Selection */}
      {categories.length > 0 && (
        <div className="animate-fade-in">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            2. Choose Category
          </label>
          <div className="relative">
            <select
              value={selectedCategoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="input-field appearance-none pr-10"
            >
              <option value="">Select a category...</option>
              {categories.map((market) => (
                <option key={market.id} value={market.id}>
                  {market.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              size={20}
            />
          </div>
        </div>
      )}

      {/* Niche Selection */}
      {niches.length > 0 && (
        <div className="animate-fade-in">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            3. Choose Niche
          </label>
          <div className="relative">
            <select
              value={selectedNicheId}
              onChange={(e) => handleNicheChange(e.target.value)}
              className="input-field appearance-none pr-10"
            >
              <option value="">Select a niche...</option>
              {niches.map((market) => (
                <option key={market.id} value={market.id}>
                  {market.name}
                  {market.metadata?.trending && ' 🔥'}
                  {market.metadata?.searchVolumeTier === 'high' && ' 📈'}
                </option>
              ))}
            </select>
            <ChevronDown
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              size={20}
            />
          </div>
        </div>
      )}

      {/* Sub-Niche Selection (Optional) */}
      {subNiches.length > 0 && (
        <div className="animate-fade-in">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            4. Refine Further (Optional)
          </label>
          <div className="relative">
            <select
              onChange={(e) => e.target.value && handleSubNicheChange(e.target.value)}
              className="input-field appearance-none pr-10"
            >
              <option value="">Select a sub-niche (optional)...</option>
              {subNiches.map((market) => (
                <option key={market.id} value={market.id}>
                  {market.name}
                  {market.metadata?.trending && ' 🔥'}
                </option>
              ))}
            </select>
            <ChevronDown
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              size={20}
            />
          </div>
        </div>
      )}

      {/* Selected Market Display */}
      {selectedMarket && (
        <div className="mt-6 p-4 bg-indigo-50 border border-indigo-200 rounded-lg animate-fade-in">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900 mb-1">Selected Market:</h4>
              <p className="text-lg text-indigo-600 font-medium">{selectedMarket.name}</p>

              {selectedMarket.metadata && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedMarket.metadata.trending && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-medium rounded-full flex items-center gap-1">
                      <TrendingUp size={12} />
                      Trending
                    </span>
                  )}
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      selectedMarket.metadata.searchVolumeTier === 'high'
                        ? 'bg-green-100 text-green-800'
                        : selectedMarket.metadata.searchVolumeTier === 'medium'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {selectedMarket.metadata.searchVolumeTier.toUpperCase()} volume
                  </span>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      selectedMarket.metadata.competition === 'low'
                        ? 'bg-green-100 text-green-800'
                        : selectedMarket.metadata.competition === 'medium'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {selectedMarket.metadata.competition.toUpperCase()} competition
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
