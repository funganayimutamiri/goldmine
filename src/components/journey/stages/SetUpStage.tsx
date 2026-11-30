import { useState } from 'react'
import { useJourneyStore } from '../../../stores/journeyStore'
import { SETUP_LAST_CHECKED, SETUP_SECTIONS, UK_SETUP, type SetupAppliesTo } from '../../../data/ukSetup'
import { formatDate, isPastReview } from '../../../journey/dates'
import { ExternalLink } from 'lucide-react'

type Structure = Exclude<SetupAppliesTo, 'both'> | 'unsure'

const STRUCTURES: { value: Structure; label: string }[] = [
  { value: 'sole-trader', label: 'Sole trader' },
  { value: 'company', label: 'Limited company' },
  { value: 'unsure', label: 'Not sure yet' },
]

export function SetUpStage() {
  const setupChecked = useJourneyStore((s) => s.setupChecked)
  const toggleSetupItem = useJourneyStore((s) => s.toggleSetupItem)
  const [structure, setStructure] = useState<Structure>('unsure')

  const items = UK_SETUP.filter(
    (item) => structure === 'unsure' || item.appliesTo === 'both' || item.appliesTo === structure
  )

  return (
    <div className="space-y-6">
      <p className="text-gray-600">
        The essentials for setting up in the UK. Tick things off as you go.
      </p>

      <fieldset>
        <legend className="text-sm font-medium text-gray-700 mb-2">How are you setting up?</legend>
        <div className="flex flex-wrap gap-2">
          {STRUCTURES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setStructure(value)}
              aria-pressed={structure === value}
              className={`px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${
                structure === value
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-white border-gray-300 text-gray-700 hover:border-indigo-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      {SETUP_SECTIONS.map((section) => {
        const sectionItems = items.filter((item) => item.section === section)
        if (sectionItems.length === 0) return null
        return (
          <section key={section} className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">{section}</h3>
            <ul className="space-y-3">
              {sectionItems.map((item) => {
                const checked = setupChecked.includes(item.id)
                return (
                  <li
                    key={item.id}
                    className={`border rounded-lg p-3 sm:p-4 ${checked ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white'}`}
                  >
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSetupItem(item.id)}
                        className="w-5 h-5 mt-0.5 text-indigo-600 border-gray-300 rounded-sm shrink-0"
                      />
                      <span className="flex-1 min-w-0">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-gray-900">{item.title}</span>
                          {item.status === 'announced' && (
                            <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                              Announced, not yet law
                            </span>
                          )}
                          {isPastReview(item.reviewBy) && (
                            <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded-full">
                              May be out of date
                            </span>
                          )}
                        </span>
                        <span className="block text-sm text-gray-600 mt-1">{item.body}</span>
                      </span>
                    </label>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 ml-8">
                      {item.links.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800"
                        >
                          {link.label}
                          <ExternalLink size={12} />
                        </a>
                      ))}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}

      <p className="text-xs text-gray-500 border-t border-gray-200 pt-4">
        Last checked {formatDate(SETUP_LAST_CHECKED)}. Rules change, so check the linked GOV.UK page
        before acting. This is general guidance, not tax or legal advice.
      </p>
    </div>
  )
}
