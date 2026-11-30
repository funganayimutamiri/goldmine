import { Link } from 'react-router-dom'
import { useJourneyStore } from '../../../stores/journeyStore'
import { stagePath } from '../../../journey/stages'
import { CopyButton } from '../../shared/CopyButton'
import { EXAMPLE_RESEARCH_MARKET, EXAMPLE_RESEARCH_NOTES } from '../../../data/exampleResearch'
import { ExternalLink, FlaskConical } from 'lucide-react'

// Phrases that signal an unmet need or willingness to pay, rather than general chat
const SIGNALS = [
  'is there a tool',
  "I'd pay for",
  'what do you use for',
  'anyone else struggle',
  "I'm tired of",
  "can't find a good",
  'how do you deal with',
  'wish there was',
  'too expensive',
  'gave up on',
]

const LOOK_FOR = [
  'Problems that come up again and again, from different people',
  'Workarounds: spreadsheets, paper lists, stitching several products together',
  'People asking whether a tool exists, or saying they would pay for one',
  'Complaints about products they already use (2 and 3 star reviews are the most useful)',
  'Strong feelings: stress, embarrassment, wasted money or time',
]

export function DataGatheringStep() {
  const selectedMarket = useJourneyStore((s) => s.selectedMarket)
  const researchNotes = useJourneyStore((s) => s.researchNotes)
  const setResearchNotes = useJourneyStore((s) => s.setResearchNotes)

  const q = encodeURIComponent(selectedMarket)
  const discussionQuery = `"${selectedMarket}" (${SIGNALS.map((s) => `"${s}"`).join(' OR ')})`
  const sources = [
    {
      name: 'Reddit and forums',
      href: `https://www.google.com/search?q=${encodeURIComponent(`${discussionQuery} site:reddit.com`)}`,
      tip: 'Threads where people describe a problem or ask for a better option.',
    },
    {
      name: 'UK forums',
      href: `https://www.google.com/search?q=${encodeURIComponent(`${discussionQuery} (site:mumsnet.com OR site:forums.moneysavingexpert.com)`)}`,
      tip: 'Mumsnet and MoneySavingExpert are full of detailed, honest UK discussions.',
    },
    {
      name: 'Product reviews',
      href: `https://www.amazon.co.uk/s?k=${q}`,
      tip: 'Open popular products and read the 2 and 3 star reviews.',
    },
    {
      name: 'Trustpilot',
      href: `https://uk.trustpilot.com/search?query=${q}`,
      tip: 'What customers of existing companies complain about.',
    },
    {
      name: 'YouTube comments',
      href: `https://www.youtube.com/results?search_query=${q}`,
      tip: 'Comments under popular videos often say what the video did not solve.',
    },
  ]

  return (
    <div className="space-y-6">
      <p className="text-gray-600">
        Find out what problems people have with {selectedMarket || 'your market'}, in their own
        words. Spend 30 to 60 minutes across a few of the places below, then add your notes.
      </p>

      <div>
        <h3 className="font-semibold text-gray-900 mb-3">Where to look</h3>
        <ul className="space-y-3">
          {sources.map((source) => (
            <li key={source.name} className="border border-gray-200 rounded-lg p-3">
              <a
                href={source.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-800"
              >
                {source.name}
                <ExternalLink size={14} />
              </a>
              <p className="text-sm text-gray-600 mt-1">{source.tip}</p>
            </li>
          ))}
          <li className="border border-gray-200 rounded-lg p-3">
            <p className="font-medium text-gray-900">Talk to people</p>
            <p className="text-sm text-gray-600 mt-1">
              Three to five short chats with people in this market are worth more than hours of
              reading. Ask about the last time they hit the problem and what they did about it.{' '}
              <Link to={stagePath('talk-to-customers')} className="text-indigo-600 hover:text-indigo-800 underline">
                Get a conversation guide
              </Link>
            </p>
          </li>
        </ul>
        <div className="mt-3 flex items-center gap-3 text-sm text-gray-600">
          <span>Search phrases used above:</span>
          <CopyButton text={discussionQuery} />
        </div>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-2">What to look for</h3>
        <ul className="list-disc list-inside space-y-1 text-gray-700">
          {LOOK_FOR.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-gray-700">
        <p className="font-semibold text-gray-900 mb-1">How to write your notes</p>
        <p>
          One note per problem or observation, with where you saw it. Short quotes are useful.
          Never copy usernames, names or anything else that identifies a person.
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="researchNotes" className="block text-sm font-medium text-gray-700">
            Your research notes
          </label>
          <button
            type="button"
            onClick={() => setResearchNotes(EXAMPLE_RESEARCH_NOTES)}
            className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800"
          >
            <FlaskConical size={14} />
            Try with example notes
          </button>
        </div>
        <textarea
          id="researchNotes"
          value={researchNotes}
          onChange={(e) => setResearchNotes(e.target.value)}
          className="textarea-field h-64 text-sm"
          placeholder={`Source: parenting forum thread about weeknight dinners
- Parents abandon their meal plan by Wednesday when schedules change
- Quote: "The planning is harder than the cooking."

Source: 3 star reviews of a meal-kit service
- Portions are made for two adults, not families`}
        />
        {researchNotes === EXAMPLE_RESEARCH_NOTES && (
          <p className="text-sm text-gray-500 mt-2">
            These example notes are made up and about "{EXAMPLE_RESEARCH_MARKET}", so the pain
            points and ideas you get next will be about that market.
          </p>
        )}
      </div>
    </div>
  )
}
