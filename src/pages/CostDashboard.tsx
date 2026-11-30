import { useEffect, useState } from 'react'
import { DollarSign, Database, Zap, TrendingDown } from 'lucide-react'
import { apiClient } from '../services/api/client'

interface CacheStats {
  total_entries: number
  total_tokens_cached: number
  entries_with_embeddings: number
}

interface PipelineRunSummary {
  id: string
  status: string
  cost_usd: number
  started_at: string | null
  completed_at: string | null
}

export function CostDashboard() {
  const [cacheStats, setCacheStats] = useState<CacheStats | null>(null)
  const [recentRuns] = useState<PipelineRunSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      apiClient.get('/cache/stats').then(r => setCacheStats(r.data)).catch(() => {}),
    ]).finally(() => setLoading(false))
  }, [])

  const totalCost = recentRuns.reduce((sum, r) => sum + r.cost_usd, 0)
  const estimatedSavings = cacheStats
    ? (cacheStats.total_tokens_cached / 1_000_000) * 2.0 // Sonnet 5.5 input pricing
    : 0

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">Cost Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<DollarSign size={20} />}
            label="Total API Cost"
            value={`$${totalCost.toFixed(4)}`}
            color="text-yellow-400"
          />
          <StatCard
            icon={<TrendingDown size={20} />}
            label="Est. Savings (Cache)"
            value={`$${estimatedSavings.toFixed(4)}`}
            color="text-green-400"
          />
          <StatCard
            icon={<Database size={20} />}
            label="Cached Responses"
            value={String(cacheStats?.total_entries || 0)}
            color="text-blue-400"
          />
          <StatCard
            icon={<Zap size={20} />}
            label="Tokens Cached"
            value={formatNumber(cacheStats?.total_tokens_cached || 0)}
            color="text-purple-400"
          />
        </div>

        {/* Cache Details */}
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Cache Performance</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-400">Entries with Embeddings</p>
              <p className="text-2xl font-bold text-white">
                {cacheStats?.entries_with_embeddings || 0}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Semantic matching enabled
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Cache Hit Rate</p>
              <p className="text-2xl font-bold text-white">
                {cacheStats && cacheStats.total_entries > 0
                  ? 'Active'
                  : 'No data yet'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Similar prompts (cosine {'>'} 0.92) return cached results
              </p>
            </div>
          </div>
        </div>

        {/* Model Pricing Reference */}
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Model Pricing</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 border-b border-gray-700">
                  <th className="text-left py-2">Model</th>
                  <th className="text-right py-2">Input / 1M tokens</th>
                  <th className="text-right py-2">Output / 1M tokens</th>
                  <th className="text-right py-2">Use Case</th>
                </tr>
              </thead>
              <tbody className="text-gray-300">
                <tr className="border-b border-gray-800">
                  <td className="py-2">Haiku 4.5</td>
                  <td className="text-right">$1.00</td>
                  <td className="text-right">$5.00</td>
                  <td className="text-right text-gray-500">Classification, formatting</td>
                </tr>
                <tr className="border-b border-gray-800">
                  <td className="py-2">Sonnet 5.5</td>
                  <td className="text-right">$2.00</td>
                  <td className="text-right">$10.00</td>
                  <td className="text-right text-gray-500">Generation, analysis</td>
                </tr>
                <tr>
                  <td className="py-2">Opus 5.5</td>
                  <td className="text-right">$4.00</td>
                  <td className="text-right">$20.00</td>
                  <td className="text-right text-gray-500">Complex reasoning</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: string
  color: string
}) {
  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4">
      <div className={`flex items-center gap-2 mb-2 ${color}`}>
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  )
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}
