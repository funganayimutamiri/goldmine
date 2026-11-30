import { useWizardStore } from '../../../stores/wizardStore'
import { useGenerateLandingPage } from '../../../hooks/useClaudeAPI'
import { Button } from '../../ui/Button'
import { CopyButton } from '../../shared/CopyButton'
import { InlineLoader } from '../../ui/LoadingStates'
import { Check, Sparkles, Rocket } from 'lucide-react'

export function LandingPageStep() {
  const painPoints = useWizardStore((s) => s.painPoints)
  const selectedIdea = useWizardStore((s) => s.selectedIdea)
  const finalPrompt = useWizardStore((s) => s.finalPrompt)
  const setFinalPrompt = useWizardStore((s) => s.setFinalPrompt)
  const selectedMarket = useWizardStore((s) => s.selectedMarket)

  const generateMutation = useGenerateLandingPage()

  const handleGenerate = async () => {
    const result = await generateMutation.mutateAsync({
      painPoints,
      idea: selectedIdea,
    })
    setFinalPrompt(result)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Step 5: Generate Landing Page Prompt
        </h2>
        <p className="text-gray-600 mb-6">
          Create a complete Lovable.dev prompt for your landing page using the Before-After-Bridge framework.
        </p>
      </div>

      {generateMutation.isPending && (
        <div className="space-y-4">
          <InlineLoader text="Generating Lovable.dev prompt with AI..." />
          <div className="bg-linear-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3 sm:p-4">
            <div className="flex items-start gap-3">
              <Sparkles className="text-green-600 shrink-0 mt-0.5" size={20} />
              <div>
                <p className="text-sm text-green-700 mb-2">
                  Crafting a complete landing page prompt using the Before-After-Bridge framework...
                </p>
                <p className="text-xs text-green-600">
                  This typically takes 20-40 seconds
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {!finalPrompt && !generateMutation.isPending && (
        <div className="space-y-4">
          <div className="bg-linear-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3 sm:p-4">
            <div className="flex items-start gap-3">
              <Rocket className="text-green-600 shrink-0 mt-0.5" size={20} />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Final Step: Landing Page Prompt</h3>
                <p className="text-sm text-gray-600">
                  AI will create a complete Lovable.dev prompt that includes all the pain points and business idea details formatted for a high-converting landing page using the Before-After-Bridge framework.
                </p>
              </div>
            </div>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={generateMutation.isPending || !selectedIdea.trim()}
            loading={generateMutation.isPending}
            variant="primary"
            className="w-full sm:w-auto bg-green-600 hover:bg-green-700"
          >
            <Sparkles size={18} className="mr-2 inline" />
            Generate Landing Page Prompt
          </Button>

          {generateMutation.isError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              Error generating prompt. Please try again.
            </div>
          )}
        </div>
      )}

      {finalPrompt && (
        <div className="space-y-4">
          <div className="bg-green-100 border-2 border-green-500 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <Check className="text-green-600 mr-2" size={24} />
                <h3 className="text-xl font-bold text-gray-900">
                  Lovable.dev Prompt Ready!
                </h3>
              </div>
              <CopyButton text={finalPrompt} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700" />
            </div>

            <div className="bg-white p-4 rounded-lg max-h-96 overflow-y-auto border border-green-300">
              <pre className="text-sm text-gray-800 whitespace-pre-wrap">
                {finalPrompt}
              </pre>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Next Steps:</h3>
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
                </a>
              </li>
              <li>Paste the prompt and generate your landing page</li>
              <li>Review and customize as needed</li>
              <li>Publish and start validating your idea!</li>
            </ol>
          </div>

          {/* Completion */}
          <div className="bg-linear-to-r from-orange-500 to-yellow-500 rounded-lg shadow-lg p-6 mt-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">
                    🎉 Wizard Complete!
                  </h3>
                  <p className="text-orange-50 text-sm">
                    Your market research for <span className="font-semibold">{selectedMarket}</span> is ready
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
