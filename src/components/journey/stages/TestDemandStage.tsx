import { useJourneyStore } from '../../../stores/journeyStore'
import { LandingPageStep } from './LandingPageStep'
import { Target, Globe, Share2, ClipboardCheck } from 'lucide-react'

const CHANNELS = [
  'People you know',
  'Online communities that allow it',
  'Local groups and noticeboards',
  'A market stall or pop-up (e.g. a Sheffield Markets day let)',
  'A small ad budget (e.g. £20 to £50)',
]

export function TestDemandStage() {
  const testGoal = useJourneyStore((s) => s.testGoal)
  const testDeadline = useJourneyStore((s) => s.testDeadline)
  const testChannels = useJourneyStore((s) => s.testChannels)
  const testResults = useJourneyStore((s) => s.testResults)
  const setTestGoal = useJourneyStore((s) => s.setTestGoal)
  const setTestDeadline = useJourneyStore((s) => s.setTestDeadline)
  const toggleTestChannel = useJourneyStore((s) => s.toggleTestChannel)
  const setTestResults = useJourneyStore((s) => s.setTestResults)

  return (
    <div className="space-y-8">
      <p className="text-gray-600">
        Before building anything, see whether real people take a real step: sign up, pre-order or
        ask to buy. Decide what counts as success before you start, so the result is honest.
      </p>

      <section className="space-y-3">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
          <Target size={20} className="text-indigo-600" />
          1. Set your target
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="testGoal" className="block text-sm font-medium text-gray-700 mb-1">
              What would count as success?
            </label>
            <input
              id="testGoal"
              value={testGoal}
              onChange={(e) => setTestGoal(e.target.value)}
              className="input-field"
              placeholder="e.g. 20 sign-ups or 5 pre-orders"
            />
          </div>
          <div>
            <label htmlFor="testDeadline" className="block text-sm font-medium text-gray-700 mb-1">
              By when?
            </label>
            <input
              id="testDeadline"
              type="date"
              value={testDeadline}
              onChange={(e) => setTestDeadline(e.target.value)}
              className="input-field"
            />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
          <Globe size={20} className="text-indigo-600" />
          2. Build a simple landing page
        </h3>
        <LandingPageStep />
      </section>

      <section className="space-y-3">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
          <Share2 size={20} className="text-indigo-600" />
          3. Where you'll share it
        </h3>
        <ul className="space-y-2">
          {CHANNELS.map((channel) => (
            <li key={channel}>
              <label className="flex items-center gap-2 text-gray-700">
                <input
                  type="checkbox"
                  checked={testChannels.includes(channel)}
                  onChange={() => toggleTestChannel(channel)}
                  className="w-4 h-4 text-indigo-600 border-gray-300 rounded-sm"
                />
                {channel}
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
          <ClipboardCheck size={20} className="text-indigo-600" />
          4. What happened
        </h3>
        <textarea
          aria-label="Test results"
          value={testResults}
          onChange={(e) => setTestResults(e.target.value)}
          className="textarea-field h-32 text-sm"
          placeholder="e.g. 140 visits, 23 sign-ups, 2 people asked about price. Beat the target of 20."
        />
      </section>
    </div>
  )
}
