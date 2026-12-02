import { useJourneyStore } from '../../../stores/journeyStore'
import { useGenerateLandingPage } from '../../../hooks/useClaudeAPI'
import { runAndSave } from '../../../hooks/useJourneyHelpers'
import { landingPageOutline } from '../../../journey/templates'
import { Button } from '../../ui/Button'
import { CopyButton } from '../../shared/CopyButton'
import { InlineLoader } from '../../ui/LoadingStates'
import { Check, Sparkles, Rocket, RotateCcw } from 'lucide-react'

// Stage 6 section: a ready-to-paste prompt for building a simple landing page
export function LandingPageStep() {
  const painPoints = useJourneyStore((s) => s.painPoints)
  const selectedIdea = useJourneyStore((s) => s.selectedIdea)
  const finalPrompt = useJourneyStore((s) => s.finalPrompt)
  const setFinalPrompt = useJourneyStore((s) => s.setFinalPrompt)
  const selectedMarket = useJourneyStore((s) => s.selectedMarket)
  const aiEnabled = useJourneyStore((s) => s.aiEnabled)

  const generateMutation = useGenerateLandingPage()

  const handleGenerate = () =>
    runAndSave(() => generateMutation.mutateAsync({ painPoints, idea: selectedIdea }), setFinalPrompt)

  return (
    <div className="space-y-4">
      {generateMutation.isPending && (
        <div className="space-y-4">
          <InlineLoader text="Writing your landing page prompt..." />
          <div className="bg-linear-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3 sm:p-4">
            <div className="flex items-start gap-3">
              <Sparkles className="text-green-600 shrink-0 mt-0.5" size={20} />
              <p className="text-sm text-green-700">This usually takes 20-40 seconds.</p>
            </div>
          </div>
        </div>
      )}

      {!finalPrompt && !generateMutation.isPending && (
        <div className="space-y-4">
          <div className="bg-linear-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3 sm:p-4">
            <div className="flex items-start gap-3">
              <Rocket className="text-green-600 shrink-0 mt-0.5" size={20} />
              <p className="text-sm text-gray-600">
                {aiEnabled
                  ? 'Goldmine writes a prompt for Lovable.dev that builds a one-page site for your idea, using the problems you found and a sign-up form to measure interest.'
                  : 'Start from a standard outline for a one-page site with a sign-up form, filled in with your idea and the problems you found. Paste it into Lovable.dev or any site builder.'}
              </p>
            </div>
          </div>

          {aiEnabled ? (
            <Button
              onClick={handleGenerate}
              disabled={generateMutation.isPending || !selectedIdea.trim()}
              loading={generateMutation.isPending}
              variant="primary"
              className="w-full sm:w-auto bg-green-600 hover:bg-green-700"
            >
              <Sparkles size={18} className="mr-2 inline" />
              Write my landing page prompt
            </Button>
          ) : (
            <Button
              onClick={() => setFinalPrompt(landingPageOutline(selectedMarket, selectedIdea, painPoints))}
              variant="primary"
              className="w-full sm:w-auto bg-green-600 hover:bg-green-700"
            >
              Use the standard page outline
            </Button>
          )}

          {generateMutation.isError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              Error generating prompt. Please try again.
            </div>
          )}
        </div>
      )}

      {finalPrompt && !generateMutation.isPending && (
        <div className="space-y-4">
          <div className="bg-green-100 border-2 border-green-500 rounded-lg p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center">
                <Check className="text-green-600 mr-2" size={24} />
                <h4 className="text-lg font-bold text-gray-900">Your landing page prompt</h4>
              </div>
              <div className="flex items-center gap-2">
                <CopyButton
                  text={finalPrompt}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                />
                {aiEnabled && (
                  <Button size="sm" variant="ghost" icon={<RotateCcw size={14} />} onClick={handleGenerate}>
                    Rewrite
                  </Button>
                )}
              </div>
            </div>

            <textarea
              aria-label="Landing page prompt"
              value={finalPrompt}
              onChange={(e) => setFinalPrompt(e.target.value)}
              className="textarea-field h-80 text-sm bg-white border-green-300"
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-3">How to use it</h4>
            <ol className="list-decimal list-inside space-y-2 text-gray-700">
              <li>Copy the prompt above</li>
              <li>
                Go to{' '}
                <a
                  href="https://lovable.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:text-indigo-800 underline"
                >
                  Lovable.dev
                </a>{' '}
                and paste it in
              </li>
              <li>Check the page reads well and the sign-up form works</li>
              <li>Publish it and share it in the places you picked below</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  )
}
