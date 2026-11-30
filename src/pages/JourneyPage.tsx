import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useJourneyStore } from '../stores/journeyStore'
import { STAGES, stagePath } from '../journey/stages'
import { currentStageIndex, hasStarted, stageStatuses } from '../journey/status'
import { Button } from '../components/ui/Button'
import { ArrowRight, CheckCircle2, Circle, CircleDot, Compass, Lightbulb, NotebookPen, RotateCcw } from 'lucide-react'

type StartPath = 'idea' | 'research' | null

export function JourneyPage() {
  const state = useJourneyStore()
  const navigate = useNavigate()
  const [showStages, setShowStages] = useState(false)

  if (!hasStarted(state) && !showStages) {
    return <Welcome onShowStages={() => setShowStages(true)} />
  }

  const statuses = stageStatuses(state)
  const current = currentStageIndex(state)
  const currentStage = current === null ? null : STAGES[current]
  const ideaPreview = state.selectedIdea.split('\n')[0]

  const handleStartOver = () => {
    if (!window.confirm("Start over? This clears everything you've entered on this device.")) return
    state.resetJourney()
    setShowStages(false)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <header>
        <p className="text-sm font-medium text-indigo-600">Your journey</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
          {state.selectedMarket || 'Start a business'}
        </h1>
        {ideaPreview && (
          <p className="text-gray-600 mt-2 line-clamp-2">
            <span className="font-medium text-gray-700">Idea: </span>
            {ideaPreview}
          </p>
        )}
      </header>

      {currentStage ? (
        <Button
          size="lg"
          onClick={() => navigate(stagePath(currentStage.slug))}
          className="w-full sm:w-auto"
        >
          Continue: {currentStage.title}
          <ArrowRight size={18} className="ml-2 inline" />
        </Button>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-green-800">
          You've worked through every stage. Revisit any of them as your business grows.
        </div>
      )}

      <ol className="bg-white rounded-lg shadow-md divide-y divide-gray-100">
        {STAGES.map((stage, i) => {
          const status = statuses[i]
          return (
            <li key={stage.slug}>
              <Link
                to={stagePath(stage.slug)}
                className={`flex items-start gap-4 p-4 hover:bg-gray-50 transition-colors ${
                  status === 'current' ? 'bg-indigo-50/60' : ''
                }`}
              >
                <span className="mt-0.5">
                  {status === 'done' && <CheckCircle2 className="text-green-600" size={22} aria-label="Done" />}
                  {status === 'current' && <CircleDot className="text-indigo-600" size={22} aria-label="Up next" />}
                  {status === 'todo' && <Circle className="text-gray-300" size={22} aria-label="Not started" />}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-xs text-gray-500">Stage {stage.number}</span>
                  <span className={`block font-semibold ${status === 'todo' ? 'text-gray-700' : 'text-gray-900'}`}>
                    {stage.title}
                  </span>
                  <span className="block text-sm text-gray-600">{stage.summary}</span>
                </span>
                {status === 'current' && (
                  <span className="hidden sm:inline text-xs font-medium text-indigo-600 self-center">Up next</span>
                )}
              </Link>
            </li>
          )
        })}
      </ol>

      {hasStarted(state) && (
        <Button variant="ghost" size="sm" icon={<RotateCcw size={14} />} onClick={handleStartOver}>
          Start over
        </Button>
      )}
    </div>
  )
}

function Welcome({ onShowStages }: { onShowStages: () => void }) {
  const navigate = useNavigate()
  const setSelectedMarket = useJourneyStore((s) => s.setSelectedMarket)
  const setOwnIdea = useJourneyStore((s) => s.setOwnIdea)
  const setSelectedIdea = useJourneyStore((s) => s.setSelectedIdea)
  const setResearchNotes = useJourneyStore((s) => s.setResearchNotes)
  const [path, setPath] = useState<StartPath>(null)
  const [idea, setIdea] = useState('')
  const [audience, setAudience] = useState('')
  const [notes, setNotes] = useState('')

  const startWithIdea = (e: FormEvent) => {
    e.preventDefault()
    setSelectedMarket(audience.trim())
    setOwnIdea(idea.trim())
    setSelectedIdea(idea.trim())
    navigate(stagePath('check-demand'))
  }

  const startWithResearch = (e: FormEvent) => {
    e.preventDefault()
    setSelectedMarket(audience.trim())
    setResearchNotes(notes.trim())
    navigate(stagePath('shape-your-idea'))
  }

  const cardClass = (active: boolean) =>
    `w-full text-left rounded-lg border-2 p-4 transition-colors ${
      active ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 bg-white hover:border-indigo-300'
    }`

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <header className="text-center">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">Start your business, step by step</h1>
        <p className="text-gray-600 mt-3">
          Goldmine guides you from a first idea to real customers: checking demand, talking to people,
          testing cheaply, planning a first version, setting up properly and finding support.
        </p>
      </header>

      <div className="space-y-3">
        <h2 className="font-semibold text-gray-900">Where are you starting from?</h2>

        <button type="button" className={cardClass(false)} onClick={() => navigate(stagePath('find-an-idea'))}>
          <span className="flex items-start gap-3">
            <Compass className="text-indigo-600 shrink-0 mt-0.5" size={22} />
            <span>
              <span className="block font-semibold text-gray-900">I don't have an idea yet</span>
              <span className="block text-sm text-gray-600">Browse markets and find problems worth solving.</span>
            </span>
          </span>
        </button>

        <div>
          <button type="button" className={cardClass(path === 'idea')} onClick={() => setPath(path === 'idea' ? null : 'idea')}>
            <span className="flex items-start gap-3">
              <Lightbulb className="text-indigo-600 shrink-0 mt-0.5" size={22} />
              <span>
                <span className="block font-semibold text-gray-900">I have an idea</span>
                <span className="block text-sm text-gray-600">Check there's demand and test it with real people.</span>
              </span>
            </span>
          </button>
          {path === 'idea' && (
            <form onSubmit={startWithIdea} className="mt-3 space-y-3 px-1">
              <div>
                <label htmlFor="startIdea" className="block text-sm font-medium text-gray-700 mb-1">
                  Your idea in one line
                </label>
                <input
                  id="startIdea"
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  className="input-field"
                  placeholder="e.g. Weekly meal plans that fit around shift work"
                />
              </div>
              <div>
                <label htmlFor="startAudienceIdea" className="block text-sm font-medium text-gray-700 mb-1">
                  Who is it for?
                </label>
                <input
                  id="startAudienceIdea"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="input-field"
                  placeholder="e.g. Busy parents who work shifts"
                />
              </div>
              <Button type="submit" disabled={!idea.trim() || !audience.trim()}>
                Start with my idea
              </Button>
            </form>
          )}
        </div>

        <div>
          <button
            type="button"
            className={cardClass(path === 'research')}
            onClick={() => setPath(path === 'research' ? null : 'research')}
          >
            <span className="flex items-start gap-3">
              <NotebookPen className="text-indigo-600 shrink-0 mt-0.5" size={22} />
              <span>
                <span className="block font-semibold text-gray-900">I've already done some research</span>
                <span className="block text-sm text-gray-600">Bring your notes and turn them into ideas.</span>
              </span>
            </span>
          </button>
          {path === 'research' && (
            <form onSubmit={startWithResearch} className="mt-3 space-y-3 px-1">
              <div>
                <label htmlFor="startAudienceResearch" className="block text-sm font-medium text-gray-700 mb-1">
                  Who is it for?
                </label>
                <input
                  id="startAudienceResearch"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="input-field"
                  placeholder="e.g. Dog owners in flats"
                />
              </div>
              <div>
                <label htmlFor="startNotes" className="block text-sm font-medium text-gray-700 mb-1">
                  Your research notes
                </label>
                <textarea
                  id="startNotes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="textarea-field h-40 text-sm"
                  placeholder="Paste what you found: problems people describe, quotes, complaints about existing products. Leave out names."
                />
              </div>
              <Button type="submit" disabled={!audience.trim() || !notes.trim()}>
                Start with my research
              </Button>
            </form>
          )}
        </div>
      </div>

      <p className="text-center text-sm text-gray-600">
        Only need part of it?{' '}
        <button type="button" onClick={onShowStages} className="text-indigo-600 hover:text-indigo-800 underline">
          See all nine stages
        </button>
      </p>
    </div>
  )
}
