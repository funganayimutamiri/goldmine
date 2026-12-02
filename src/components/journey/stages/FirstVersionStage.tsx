import { Link } from 'react-router-dom'
import { useJourneyStore } from '../../../stores/journeyStore'
import { useFirstVersionPlan } from '../../../hooks/useJourneyHelpers'
import { stagePath } from '../../../journey/stages'
import { FIRST_VERSION_TEMPLATE } from '../../../journey/templates'
import { Button } from '../../ui/Button'
import { CopyButton } from '../../shared/CopyButton'
import { InlineLoader } from '../../ui/LoadingStates'
import { Info } from 'lucide-react'

export function FirstVersionStage() {
  const selectedIdea = useJourneyStore((s) => s.selectedIdea)
  const painPoints = useJourneyStore((s) => s.painPoints)
  const interviewSummary = useJourneyStore((s) => s.interviewSummary)
  const testResults = useJourneyStore((s) => s.testResults)
  const firstVersionPlan = useJourneyStore((s) => s.firstVersionPlan)
  const setFirstVersionPlan = useJourneyStore((s) => s.setFirstVersionPlan)
  const aiEnabled = useJourneyStore((s) => s.aiEnabled)

  const plan = useFirstVersionPlan()
  const missingEvidence = !interviewSummary.trim() || !testResults.trim()

  return (
    <div className="space-y-6">
      <p className="text-gray-600">
        Work out the smallest version of your idea someone would pay for, what it costs to start,
        and a sensible first price. Doing things by hand at first is fine; it's how you learn what
        to build.
      </p>

      {missingEvidence && (
        <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-gray-700">
          <Info size={18} className="text-blue-600 shrink-0 mt-0.5" />
          <p>
            The plan is more reliable with evidence. Consider finishing{' '}
            <Link to={stagePath('talk-to-customers')} className="text-indigo-600 hover:text-indigo-800 underline">
              Talk to customers
            </Link>{' '}
            and{' '}
            <Link to={stagePath('test-demand')} className="text-indigo-600 hover:text-indigo-800 underline">
              Test demand cheaply
            </Link>{' '}
            first.
          </p>
        </div>
      )}

      {plan.isRunning ? (
        <InlineLoader text="Drafting your first version plan..." />
      ) : !aiEnabled ? (
        <Button
          variant={firstVersionPlan ? 'secondary' : 'primary'}
          onClick={() => {
            if (firstVersionPlan && !window.confirm('Replace your plan with the blank template?')) return
            setFirstVersionPlan(FIRST_VERSION_TEMPLATE)
          }}
        >
          Use the plan template
        </Button>
      ) : (
        <Button
          variant={firstVersionPlan ? 'secondary' : 'primary'}
          onClick={() => plan.run({ idea: selectedIdea, painPoints, interviewSummary, testResults })}
        >
          {firstVersionPlan ? 'Draft it again' : 'Draft my first version plan'}
        </Button>
      )}

      <div className="space-y-2">
        <label htmlFor="firstVersionPlan" className="block text-sm font-medium text-gray-700">
          Your plan (edit it as much as you like)
        </label>
        <textarea
          id="firstVersionPlan"
          value={firstVersionPlan}
          onChange={(e) => setFirstVersionPlan(e.target.value)}
          className="textarea-field h-96 text-sm"
          placeholder="Draft a plan above, or write your own: what you'll offer first, what it costs to start, your price, and how you'll find the first 10 customers."
        />
        {firstVersionPlan && <CopyButton text={firstVersionPlan} />}
      </div>
    </div>
  )
}
