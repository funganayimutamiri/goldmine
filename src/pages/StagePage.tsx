import { Link, Navigate, useParams } from 'react-router-dom'
import { useJourneyStore } from '../stores/journeyStore'
import { STAGES, getNextStage, getStage, isStageSlug, stagePath } from '../journey/stages'
import { STAGE_COMPONENTS } from '../components/journey/stageComponents'
import { Button } from '../components/ui/Button'
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react'

export function StagePage() {
  const { slug } = useParams()
  const state = useJourneyStore()

  if (!isStageSlug(slug)) return <Navigate to="/" replace />

  const stage = getStage(slug)
  const next = getNextStage(slug)
  const Body = STAGE_COMPONENTS[slug]
  const requirement = stage.requires?.(state) ?? null
  const isComplete = stage.isComplete(state)
  const canMarkDone = stage.canMarkDone?.(state) ?? false

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <header className="mb-6">
        <p className="text-sm font-medium text-indigo-600">
          Stage {stage.number} of {STAGES.length}
        </p>
        <div className="flex flex-wrap items-center gap-3 mt-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{stage.title}</h1>
          {isComplete && (
            <span className="inline-flex items-center gap-1 text-sm bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
              <CheckCircle2 size={14} />
              Done
            </span>
          )}
        </div>
        <p className="text-gray-600 mt-2">{stage.why}</p>
      </header>

      <div className="bg-white rounded-lg shadow-md p-4 sm:p-8">
        {requirement ? (
          <div className="text-center py-8">
            <p className="text-gray-700 mb-4">{requirement.message}</p>
            <Link
              to={stagePath(requirement.linkSlug)}
              className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-800"
            >
              Go to {getStage(requirement.linkSlug).title}
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <Body />
        )}
      </div>

      <footer className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4">
        <Link to="/" className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900">
          <ArrowLeft size={16} />
          Your journey
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {stage.completion === 'manual' && !requirement && (
            <div className="flex flex-col items-start sm:items-end gap-1">
              <Button
                variant={isComplete ? 'secondary' : 'primary'}
                disabled={!isComplete && !canMarkDone}
                onClick={() => state.setStageDone(slug, !isComplete)}
                icon={isComplete ? undefined : <CheckCircle2 size={16} />}
              >
                {isComplete ? 'Mark as not done' : 'Mark as done'}
              </Button>
              {!isComplete && !canMarkDone && stage.markDoneHint && (
                <span className="text-xs text-gray-500">{stage.markDoneHint}</span>
              )}
            </div>
          )}
          {next ? (
            <Link
              to={stagePath(next.slug)}
              className="inline-flex items-center justify-center gap-1 font-medium text-indigo-600 hover:text-indigo-800"
            >
              Next: {next.title}
              <ArrowRight size={16} />
            </Link>
          ) : (
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1 font-medium text-indigo-600 hover:text-indigo-800"
            >
              Back to your journey
              <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </footer>
    </div>
  )
}
