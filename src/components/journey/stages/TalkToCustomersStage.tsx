import { useJourneyStore } from '../../../stores/journeyStore'
import { useInterviewScript, useInterviewSummary } from '../../../hooks/useJourneyHelpers'
import { TAKEAWAYS_PLACEHOLDER, conversationGuide } from '../../../journey/templates'
import { Button } from '../../ui/Button'
import { CopyButton } from '../../shared/CopyButton'
import { InlineLoader } from '../../ui/LoadingStates'
import { MessageSquare, NotebookPen, Scale, ShieldCheck } from 'lucide-react'

export function TalkToCustomersStage() {
  const selectedMarket = useJourneyStore((s) => s.selectedMarket)
  const selectedIdea = useJourneyStore((s) => s.selectedIdea)
  const painPoints = useJourneyStore((s) => s.painPoints)
  const interviewScript = useJourneyStore((s) => s.interviewScript)
  const interviewNotes = useJourneyStore((s) => s.interviewNotes)
  const interviewSummary = useJourneyStore((s) => s.interviewSummary)
  const setInterviewScript = useJourneyStore((s) => s.setInterviewScript)
  const setInterviewNotes = useJourneyStore((s) => s.setInterviewNotes)
  const setInterviewSummary = useJourneyStore((s) => s.setInterviewSummary)
  const aiEnabled = useJourneyStore((s) => s.aiEnabled)

  const script = useInterviewScript()
  const summary = useInterviewSummary()

  return (
    <div className="space-y-8">
      <p className="text-gray-600">
        Aim for five to ten short conversations with people who have the problem. You're there to
        learn about their situation, not to pitch your idea.
      </p>

      {/* 1. Conversation guide */}
      <section className="space-y-3">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
          <MessageSquare size={20} className="text-indigo-600" />
          1. Your conversation guide
        </h3>
        <p className="text-sm text-gray-600">
          Who to talk to, how to open, and questions about what people actually do today.
        </p>
        {script.isRunning ? (
          <InlineLoader text="Writing your conversation guide..." />
        ) : aiEnabled ? (
          <Button
            variant={interviewScript ? 'secondary' : 'primary'}
            onClick={() => script.run({ market: selectedMarket, idea: selectedIdea, painPoints })}
          >
            {interviewScript ? 'Rewrite my guide' : 'Write my conversation guide'}
          </Button>
        ) : (
          <Button
            variant={interviewScript ? 'secondary' : 'primary'}
            onClick={() => {
              if (interviewScript && !window.confirm('Replace your guide with the standard one?')) return
              setInterviewScript(conversationGuide(selectedMarket, selectedIdea))
            }}
          >
            Use the standard guide
          </Button>
        )}
        {interviewScript && (
          <div className="space-y-2">
            <textarea
              aria-label="Conversation guide"
              value={interviewScript}
              onChange={(e) => setInterviewScript(e.target.value)}
              className="textarea-field h-72 text-sm"
            />
            <CopyButton text={interviewScript} />
          </div>
        )}
      </section>

      {/* 2. Notes */}
      <section className="space-y-3">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
          <NotebookPen size={20} className="text-indigo-600" />
          2. Your notes
        </h3>
        <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-gray-700">
          <ShieldCheck size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <p>
            No names or contact details. Write "Person 1", "Person 2" and so on. Your notes are sent
            for analysis when you ask for a summary.
          </p>
        </div>
        <textarea
          aria-label="Conversation notes"
          value={interviewNotes}
          onChange={(e) => setInterviewNotes(e.target.value)}
          className="textarea-field h-56 text-sm"
          placeholder={`Person 1 (works shifts, two kids)
- Plans meals on Sunday, gives up by Wednesday
- Tried two recipe apps, both "too much faff"
- Spends about £15 a week on takeaways when plans fall apart`}
        />
      </section>

      {/* 3. Summary */}
      <section className="space-y-3">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
          <Scale size={20} className="text-indigo-600" />
          3. What did people really say?
        </h3>
        <p className="text-sm text-gray-600">
          Separate real interest (time or money already spent) from people being polite, and decide
          whether to keep going.
        </p>
        {!aiEnabled && !summary.isRunning && (
          <textarea
            aria-label="Summary of your conversations"
            value={interviewSummary}
            onChange={(e) => setInterviewSummary(e.target.value)}
            className="textarea-field h-56 text-sm"
            placeholder={TAKEAWAYS_PLACEHOLDER}
          />
        )}
        {!aiEnabled ? null : summary.isRunning ? (
          <InlineLoader text="Reading your notes..." />
        ) : (
          <Button
            variant={interviewSummary ? 'secondary' : 'primary'}
            disabled={!interviewNotes.trim()}
            onClick={() => summary.run({ idea: selectedIdea, notes: interviewNotes })}
          >
            {interviewSummary ? 'Summarise again' : 'Summarise my notes'}
          </Button>
        )}
        {aiEnabled && interviewSummary && (
          <textarea
            aria-label="Summary of your conversations"
            value={interviewSummary}
            onChange={(e) => setInterviewSummary(e.target.value)}
            className="textarea-field h-72 text-sm"
          />
        )}
      </section>
    </div>
  )
}
