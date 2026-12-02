import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useJourneyStore } from '../../../stores/journeyStore'
import { useExtractPainPoints, useGenerateBusinessIdeas } from '../../../hooks/useClaudeAPI'
import { runAndSave } from '../../../hooks/useJourneyHelpers'
import { splitIdeas } from '../../../journey/ideas'
import { stagePath } from '../../../journey/stages'
import { Button } from '../../ui/Button'
import { CopyButton } from '../../shared/CopyButton'
import { InlineLoader } from '../../ui/LoadingStates'
import { CheckCircle2, Lightbulb, AlertTriangle, RotateCcw, User } from 'lucide-react'

export function ProcessDataStep() {
  const researchNotes = useJourneyStore((s) => s.researchNotes)
  const ownIdea = useJourneyStore((s) => s.ownIdea)
  const painPoints = useJourneyStore((s) => s.painPoints)
  const businessIdeas = useJourneyStore((s) => s.businessIdeas)
  const selectedIdea = useJourneyStore((s) => s.selectedIdea)
  const aiEnabled = useJourneyStore((s) => s.aiEnabled)
  const setOwnIdea = useJourneyStore((s) => s.setOwnIdea)
  const setPainPoints = useJourneyStore((s) => s.setPainPoints)
  const setBusinessIdeas = useJourneyStore((s) => s.setBusinessIdeas)
  const setSelectedIdea = useJourneyStore((s) => s.setSelectedIdea)
  const [expandedPainPoints, setExpandedPainPoints] = useState(false)
  const [expandedIdeas, setExpandedIdeas] = useState(false)

  const extractMutation = useExtractPainPoints()
  const generateMutation = useGenerateBusinessIdeas()

  const handleExtractPainPoints = () =>
    runAndSave(() => extractMutation.mutateAsync(researchNotes), setPainPoints)

  const handleGenerateIdeas = () =>
    runAndSave(() => generateMutation.mutateAsync(painPoints), setBusinessIdeas)

  const handleRedoPainPoints = () => {
    if (!window.confirm('Redo the pain points? This also clears the ideas generated from them.')) return
    setBusinessIdeas('')
    setPainPoints('')
  }

  const parsedPainPoints = painPoints
    ? painPoints
        .split('\n')
        .filter((line) => line.trim())
        .slice(0, 10)
    : []
  const parsedIdeas = splitIdeas(businessIdeas)
  const ownIdeaSelected = ownIdea.trim() !== '' && selectedIdea === ownIdea
  const busy = extractMutation.isPending || generateMutation.isPending

  return (
    <div className="space-y-6">
      <p className="text-gray-600">
        Pull the problems out of your research notes, turn them into business ideas, and choose the
        one to take forward.
      </p>

      {/* The user's own idea, if they started with one */}
      {ownIdea && (
        <div
          className={`rounded-lg border-2 p-3 sm:p-4 ${
            ownIdeaSelected ? 'border-purple-500 bg-purple-50' : 'border-gray-300 bg-white'
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            <User className="text-purple-600" size={18} />
            <span className="font-semibold text-gray-900">Your own idea</span>
            {ownIdeaSelected && (
              <span className="text-xs bg-purple-500 text-white px-2 py-0.5 rounded-full">Selected</span>
            )}
          </div>
          <textarea
            aria-label="Your own idea"
            value={ownIdea}
            onChange={(e) => setOwnIdea(e.target.value)}
            className="textarea-field h-20 text-sm"
          />
          {!ownIdeaSelected && (
            <Button size="sm" variant="secondary" className="mt-2" onClick={() => setSelectedIdea(ownIdea)}>
              Use my own idea
            </Button>
          )}
        </div>
      )}

      {aiEnabled && (
        <>
      {/* Pain points */}
      {extractMutation.isPending && (
        <div className="space-y-4">
          <InlineLoader text="Analysing your research notes..." />
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 sm:p-4">
            <p className="text-sm text-indigo-700">
              This may take 30-60 seconds while we pull out every pain point in your notes.
            </p>
          </div>
        </div>
      )}

      {!painPoints && !extractMutation.isPending && (
        <div className="space-y-4">
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 sm:p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="text-indigo-600 shrink-0 mt-0.5" size={20} />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Find the pain points</h3>
                <p className="text-sm text-gray-600">
                  Goldmine will read your notes and list every problem people mentioned.
                </p>
              </div>
            </div>
          </div>

          {researchNotes.trim() ? (
            <Button
              onClick={handleExtractPainPoints}
              disabled={busy}
              loading={extractMutation.isPending}
              className="w-full sm:w-auto"
            >
              Find pain points
            </Button>
          ) : (
            <p className="text-sm text-gray-600">
              Add your notes in{' '}
              <Link to={stagePath('research-customers')} className="text-indigo-600 hover:text-indigo-800 underline">
                Research customers
              </Link>{' '}
              first{ownIdea ? ', or use your own idea above' : ''}.
            </p>
          )}

          {extractMutation.isError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              Error extracting pain points. Please try again.
            </div>
          )}
        </div>
      )}

      {painPoints && (
        <div className="bg-green-50 border-2 border-green-500 rounded-lg p-3 sm:p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="text-green-600 shrink-0 mt-0.5" size={20} />
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Pain points from your research</h3>
              <div className="space-y-1 mb-3">
                {parsedPainPoints.map((point, idx) => (
                  <div key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-green-600 shrink-0">•</span>
                    <span className="wrap-break-word">{point}</span>
                  </div>
                ))}
                {!expandedPainPoints && painPoints.split('\n').length > 10 && (
                  <button
                    onClick={() => setExpandedPainPoints(true)}
                    className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    Show all pain points...
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <CopyButton text={painPoints} className="text-sm" />
                <Button
                  size="sm"
                  variant="ghost"
                  icon={<RotateCcw size={14} />}
                  onClick={handleRedoPainPoints}
                  disabled={busy}
                >
                  Redo pain points
                </Button>
              </div>
            </div>
          </div>
          {expandedPainPoints && (
            <div className="mt-3 bg-white p-3 sm:p-4 rounded-lg max-h-96 overflow-y-auto">
              <pre className="text-sm text-gray-800 whitespace-pre-wrap wrap-break-word">{painPoints}</pre>
            </div>
          )}
        </div>
      )}

      {/* Business ideas */}
      {generateMutation.isPending && (
        <div className="space-y-4">
          <InlineLoader text="Generating business ideas..." />
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 sm:p-4">
            <p className="text-sm text-purple-700">Working through different angles on the problems you found...</p>
          </div>
        </div>
      )}

      {painPoints && !businessIdeas && !generateMutation.isPending && (
        <div className="space-y-4">
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 sm:p-4">
            <div className="flex items-start gap-3">
              <Lightbulb className="text-purple-600 shrink-0 mt-0.5" size={20} />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Turn them into business ideas</h3>
                <p className="text-sm text-gray-600">
                  Goldmine looks at the problems from several angles and suggests ideas to choose from.
                </p>
              </div>
            </div>
          </div>

          <Button
            onClick={handleGenerateIdeas}
            disabled={busy}
            loading={generateMutation.isPending}
            className="w-full sm:w-auto"
          >
            Generate business ideas
          </Button>

          {generateMutation.isError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              Error generating ideas. Please try again.
            </div>
          )}
        </div>
      )}

        </>
      )}

      {/* Without AI drafting: write the problems and ideas yourself */}
      {!aiEnabled && (
        <div className="space-y-4">
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 text-sm text-gray-700">
            Write down the problems from your notes, then list a few ideas that solve them. If you'd
            like Goldmine to draft these, turn on AI drafting in the sidebar.
          </div>
          {researchNotes.trim() && (
            <details className="bg-gray-50 rounded-lg p-3">
              <summary className="text-sm font-medium text-gray-700 cursor-pointer">Your research notes</summary>
              <pre className="mt-2 text-sm text-gray-700 whitespace-pre-wrap wrap-break-word max-h-64 overflow-y-auto">
                {researchNotes}
              </pre>
            </details>
          )}
          <div>
            <label htmlFor="manualPainPoints" className="block text-sm font-medium text-gray-700 mb-1">
              Problems you found
            </label>
            <textarea
              id="manualPainPoints"
              value={painPoints}
              onChange={(e) => setPainPoints(e.target.value)}
              className="textarea-field h-40 text-sm"
              placeholder={'One problem per line, for example:\nMeal plans fall apart midweek when schedules change\nMeal kits are sized for two adults, not families'}
            />
          </div>
          <div>
            <label htmlFor="manualIdeas" className="block text-sm font-medium text-gray-700 mb-1">
              Your business ideas
            </label>
            <p className="text-xs text-gray-500 mb-1">Leave a blank line between ideas, then choose one below.</p>
            <textarea
              id="manualIdeas"
              value={businessIdeas}
              onChange={(e) => setBusinessIdeas(e.target.value)}
              className="textarea-field h-40 text-sm"
              placeholder={'Meal plans built around rotating shifts\n\nA family-sized meal kit you can pause any week'}
            />
          </div>
        </div>
      )}

      {businessIdeas && !generateMutation.isPending && (
        <div className="space-y-4">
          <div className="bg-linear-to-r from-purple-50 to-indigo-50 border-2 border-purple-500 rounded-lg p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <Lightbulb className="text-purple-600 shrink-0 mt-0.5" size={24} />
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                    {parsedIdeas.length} business ideas
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">Click an idea to choose it</p>
                </div>
              </div>
              <div className="flex items-center gap-3 self-end sm:self-auto">
                <CopyButton text={businessIdeas} />
                {aiEnabled && (
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={<RotateCcw size={14} />}
                    onClick={handleGenerateIdeas}
                    disabled={busy}
                  >
                    Regenerate ideas
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:gap-4">
            {parsedIdeas.map((idea, idx) => {
              const isSelected = selectedIdea === idea
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedIdea(idea)}
                  className={`text-left p-3 sm:p-4 rounded-lg border-2 transition-all ${
                    isSelected
                      ? 'border-purple-500 bg-purple-50 shadow-lg'
                      : 'border-gray-300 bg-white hover:border-purple-300 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        isSelected ? 'border-purple-500 bg-purple-500' : 'border-gray-300 bg-white'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="text-white" size={16} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-gray-900">Idea {idx + 1}</span>
                        {isSelected && (
                          <span className="text-xs bg-purple-500 text-white px-2 py-0.5 rounded-full">Selected</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap wrap-break-word line-clamp-4">{idea}</p>
                      {!isSelected && idea.length > 200 && (
                        <span className="text-xs text-indigo-600 mt-2 inline-block">Click to view full idea...</span>
                      )}
                    </div>
                  </div>
                  {isSelected && idea.length > 200 && (
                    <div className="mt-3 pt-3 border-t border-purple-200">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap wrap-break-word">{idea}</p>
                    </div>
                  )}
                </button>
              )
            })}
          </div>

          {!expandedIdeas && (
            <button
              onClick={() => setExpandedIdeas(true)}
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Show raw ideas text...
            </button>
          )}

          {expandedIdeas && (
            <div className="bg-gray-50 p-3 sm:p-4 rounded-lg max-h-96 overflow-y-auto">
              <pre className="text-sm text-gray-800 whitespace-pre-wrap wrap-break-word">{businessIdeas}</pre>
            </div>
          )}
        </div>
      )}

      {!selectedIdea && (painPoints || ownIdea) && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
          Choose an idea to take forward to the next stages.
        </div>
      )}
    </div>
  )
}
