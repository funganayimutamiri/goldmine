import { useWizardStore } from '../../../stores/wizardStore'
import { ExternalLink } from 'lucide-react'

const BIPC_URL = 'https://www.bl.uk/bipc/market-information'

const GOOD_SIGNS = [
  'Interest is steady or growing over five years, not falling year after year',
  'Businesses already advertise to these customers (ads at the top of Google)',
  'People already spend money on solutions: products with many reviews, paid apps or services',
  'There are active places where people discuss it',
  'You can name a specific group of people this is for',
]

export function MarketValidationStep() {
  const selectedMarket = useWizardStore((s) => s.selectedMarket)
  const validationNotes = useWizardStore((s) => s.validationNotes)
  const isValidMarket = useWizardStore((s) => s.isValidMarket)
  const updateValidation = useWizardStore((s) => s.updateValidation)

  const q = encodeURIComponent(selectedMarket)
  const checks = [
    {
      name: 'Google Trends',
      href: `https://trends.google.com/trends/explore?date=today%205-y&geo=GB&q=${q}`,
      tip: 'Is interest steady or rising over the last five years? Note any seasonal spikes.',
    },
    {
      name: 'Google search',
      href: `https://www.google.com/search?q=${q}`,
      tip: 'Are there ads and shopping results? That means businesses pay to reach these customers.',
    },
    {
      name: 'Amazon UK',
      href: `https://www.amazon.co.uk/s?k=${q}`,
      tip: 'Are people buying related products? A high number of reviews is a good sign.',
    },
    {
      name: 'Forums and communities',
      href: `https://www.google.com/search?q=${q}+forum`,
      tip: 'Are people actively talking about it, asking questions and comparing options?',
    },
    {
      name: 'Free market reports',
      href: BIPC_URL,
      tip: "The British Library's Business & IP Centres, including Sheffield Central Library, give free access to paid reports such as Mintel.",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Step 2: Market Validation
        </h2>
        <p className="text-gray-600 mb-6">
          Before you dig deeper, check that enough people want this. These free checks take
          about 15 minutes.
        </p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-1">Your selected market</h3>
        <p className="text-lg text-indigo-600 font-medium">
          {selectedMarket || 'No market selected'}
        </p>
      </div>

      <div>
        <h3 className="font-semibold text-gray-900 mb-3">Where to look</h3>
        <ul className="space-y-3">
          {checks.map((check) => (
            <li key={check.name} className="border border-gray-200 rounded-lg p-3">
              <a
                href={check.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-800"
              >
                {check.name}
                <ExternalLink size={14} />
              </a>
              <p className="text-sm text-gray-600 mt-1">{check.tip}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-2">Good signs to look for</h3>
        <ul className="list-disc list-inside space-y-1 text-gray-700">
          {GOOD_SIGNS.map((sign) => (
            <li key={sign}>{sign}</li>
          ))}
        </ul>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          What you found (optional)
        </label>
        <textarea
          value={validationNotes}
          onChange={(e) => updateValidation(e.target.value, isValidMarket)}
          className="textarea-field h-32"
          placeholder="For example: interest steady for five years, peaks every January; lots of ads; three active forums..."
        />
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="marketValidated"
          checked={isValidMarket}
          onChange={(e) => updateValidation(validationNotes, e.target.checked)}
          className="w-5 h-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded-sm"
        />
        <label htmlFor="marketValidated" className="text-gray-700 font-medium">
          I've checked and there's enough demand to keep going
        </label>
      </div>
    </div>
  )
}
