import { useState } from 'react'
import { LOCAL_AREAS, SUPPORT_LAST_CHECKED, SUPPORT_SCHEMES } from '../../../data/supportSchemes'
import { formatDate, isPastReview } from '../../../journey/dates'
import { ExternalLink, Info } from 'lucide-react'

type Region = 'national' | 'local'

const REGIONS: { value: Region; label: string }[] = [
  { value: 'national', label: 'Everywhere in the UK' },
  { value: 'local', label: 'Sheffield & South Yorkshire' },
]

const KIND_STYLES: Record<string, string> = {
  grant: 'bg-green-100 text-green-800',
  loan: 'bg-blue-100 text-blue-800',
  'free help': 'bg-indigo-100 text-indigo-800',
  benefit: 'bg-purple-100 text-purple-800',
  space: 'bg-orange-100 text-orange-800',
  'tax relief': 'bg-teal-100 text-teal-800',
}

export function SupportStage() {
  const [region, setRegion] = useState<Region>('national')

  const schemes = SUPPORT_SCHEMES.filter((scheme) =>
    region === 'local' ? LOCAL_AREAS.includes(scheme.area) : !LOCAL_AREAS.includes(scheme.area)
  )

  return (
    <div className="space-y-6">
      <p className="text-gray-600">
        Free advice, grants, loans and low-cost space, checked by hand. A fuller search by area and
        eligibility is on the way.
      </p>

      <div role="tablist" className="flex flex-wrap gap-2">
        {REGIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={region === value}
            onClick={() => setRegion(value)}
            className={`px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${
              region === value
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'bg-white border-gray-300 text-gray-700 hover:border-indigo-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <ul className="grid gap-4">
        {schemes.map((scheme) => (
          <li key={scheme.id} className="border border-gray-200 rounded-lg p-4 bg-white">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-gray-900">{scheme.name}</h3>
                <p className="text-sm text-gray-500">{scheme.provider}</p>
              </div>
              <div className="flex flex-wrap gap-1">
                <span className={`text-xs px-2 py-0.5 rounded-full ${KIND_STYLES[scheme.kind]}`}>{scheme.kind}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">{scheme.area}</span>
                {isPastReview(scheme.reviewBy) && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-800">May be out of date</span>
                )}
              </div>
            </div>
            <p className="text-sm text-gray-700 mt-2">{scheme.offer}</p>
            <p className="text-sm text-gray-600 mt-1">
              <span className="font-medium text-gray-700">Who it's for: </span>
              {scheme.eligibility}
            </p>
            {scheme.note && (
              <p className="flex items-start gap-1.5 text-sm text-amber-800 bg-amber-50 rounded-sm px-2 py-1 mt-2">
                <Info size={14} className="shrink-0 mt-0.5" />
                {scheme.note}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3">
              <a
                href={scheme.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800"
              >
                Visit website
                <ExternalLink size={12} />
              </a>
              {scheme.contact && <span className="text-sm text-gray-600">{scheme.contact}</span>}
            </div>
          </li>
        ))}
      </ul>

      <p className="text-xs text-gray-500 border-t border-gray-200 pt-4">
        Last checked {formatDate(SUPPORT_LAST_CHECKED)}. Schemes open, close and change often, so check
        eligibility and dates on the provider's site before applying.
      </p>
    </div>
  )
}
