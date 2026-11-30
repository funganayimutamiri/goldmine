import { useMemo } from 'react'
import marketData from '../data/markets.json'
import type { Market, MarketData } from '../types'

export function useMarketData() {
  const data = marketData as MarketData

  const allMarkets = useMemo(() => data.markets, [])

  const findMarketById = useMemo(() => {
    const findInTree = (markets: Market[], id: string): Market | null => {
      for (const market of markets) {
        if (market.id === id) return market
        if (market.children) {
          const found = findInTree(market.children, id)
          if (found) return found
        }
      }
      return null
    }

    return (id: string): Market | null => findInTree(allMarkets, id)
  }, [allMarkets])

  const getMarketPath = useMemo(() => {
    const findPath = (
      markets: Market[],
      id: string,
      currentPath: Market[] = []
    ): Market[] | null => {
      for (const market of markets) {
        const newPath = [...currentPath, market]
        if (market.id === id) return newPath
        if (market.children) {
          const found = findPath(market.children, id, newPath)
          if (found) return found
        }
      }
      return null
    }

    return (id: string): Market[] => {
      const path = findPath(allMarkets, id)
      return path || []
    }
  }, [allMarkets])

  const searchMarkets = useMemo(() => {
    const search = (markets: Market[], query: string): Market[] => {
      const results: Market[] = []
      const lowerQuery = query.toLowerCase()

      for (const market of markets) {
        if (market.name.toLowerCase().includes(lowerQuery)) {
          results.push(market)
        }
        if (market.children) {
          results.push(...search(market.children, lowerQuery))
        }
      }

      return results
    }

    return (query: string): Market[] => {
      if (!query.trim()) return []
      return search(allMarkets, query)
    }
  }, [allMarkets])

  const getCoreMarkets = useMemo(() => {
    return allMarkets.filter((m) => m.level === 0)
  }, [allMarkets])

  const getChildrenOf = useMemo(() => {
    return (id: string): Market[] => {
      const market = findMarketById(id)
      return market?.children || []
    }
  }, [findMarketById])

  return {
    allMarkets,
    coreMarkets: getCoreMarkets,
    findMarketById,
    getMarketPath,
    searchMarkets,
    getChildrenOf,
  }
}
