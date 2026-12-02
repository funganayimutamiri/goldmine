import { useJourneyStore } from '../../stores/journeyStore'

// AI drafting is optional: with it off, every stage offers fixed templates and manual entry instead
export function AiToggle() {
  const aiEnabled = useJourneyStore((s) => s.aiEnabled)
  const setAiEnabled = useJourneyStore((s) => s.setAiEnabled)

  return (
    <div className="flex items-start justify-between gap-3 px-3 py-2">
      <div>
        <p id="ai-toggle-label" className="text-sm font-medium text-gray-700">
          AI drafting
        </p>
        <p className="text-xs text-gray-500 mt-0.5">Optional. Drafts text for you; never decides anything.</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={aiEnabled}
        aria-labelledby="ai-toggle-label"
        onClick={() => setAiEnabled(!aiEnabled)}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
          aiEnabled ? 'bg-indigo-600' : 'bg-gray-300'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            aiEnabled ? 'translate-x-5' : ''
          }`}
        />
      </button>
    </div>
  )
}
