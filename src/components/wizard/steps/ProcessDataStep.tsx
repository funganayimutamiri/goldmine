import { useState } from 'react'
import { useWizardStore } from '../../../stores/wizardStore'
import { useExtractPainPoints, useGenerateBusinessIdeas } from '../../../hooks/useClaudeAPI'
import { Button } from '../../ui/Button'
import { CopyButton } from '../../shared/CopyButton'
import { InlineLoader } from '../../ui/LoadingStates'
import { CheckCircle2, Lightbulb, AlertTriangle } from 'lucide-react'

export function ProcessDataStep() {
  const researchNotes = useWizardStore((s) => s.researchNotes)
  const painPoints = useWizardStore((s) => s.painPoints)
  const businessIdeas = useWizardStore((s) => s.businessIdeas)
  const selectedIdea = useWizardStore((s) => s.selectedIdea)
  const setPainPoints = useWizardStore((s) => s.setPainPoints)
  const setBusinessIdeas = useWizardStore((s) => s.setBusinessIdeas)
  const setSelectedIdea = useWizardStore((s) => s.setSelectedIdea)
  const [expandedPainPoints, setExpandedPainPoints] = useState(false)
  const [expandedIdeas, setExpandedIdeas] = useState(false)

  const extractMutation = useExtractPainPoints()
  const generateMutation = useGenerateBusinessIdeas()

  const handleExtractPainPoints = async () => {
    const result = await extractMutation.mutateAsync(researchNotes)
    setPainPoints(result)
  }

  const handleGenerateIdeas = async () => {
    const result = await generateMutation.mutateAsync(painPoints)
    setBusinessIdeas(result)
  }

  // Parse pain points into a list (simple split by line breaks or numbered items)
  const parsedPainPoints = painPoints
    ? painPoints
        .split('\n')
        .filter((line) => line.trim())
        .slice(0, 10) // Show first 10
    : []

  // Parse business ideas (split by numbered items or double line breaks)
  const parsedIdeas = businessIdeas
    ? businessIdeas.split(/\n\n+/).filter((idea) => idea.trim())
    : []

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Step 4: Process Data
        </h2>
        <p className="text-gray-600 mb-6">
          Extract pain points from your research notes and turn them into business ideas.
        </p>
      </div>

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
                <h3 className="font-semibold text-gray-900 mb-1">
                  Step 4A: Extract Pain Points
                </h3>
                <p className="text-sm text-gray-600">
                  Goldmine will read your notes and list every problem people mentioned.
                </p>
              </div>
            </div>
          </div>

          <Button
            onClick={handleExtractPainPoints}
            disabled={extractMutation.isPending || !researchNotes.trim()}
            loading={extractMutation.isPending}
            className="w-full sm:w-auto"
          >
            Extract Pain Points
          </Button>

          {extractMutation.isError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              Error extracting pain points. Please try again.
            </div>
          )}
        </div>
      )}

      {generateMutation.isPending && (
        <div className="space-y-4">
          <InlineLoader text="Generating business ideas with AI..." />
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 sm:p-4">
            <p className="text-sm text-purple-700">
              Applying strategic frameworks to create viable business solutions...
            </p>
          </div>
        </div>
      )}

      {painPoints && !businessIdeas && !generateMutation.isPending && (
        <div className="space-y-4">
          <div className="bg-green-50 border-2 border-green-500 rounded-lg p-3 sm:p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="text-green-600 shrink-0 mt-0.5" size={20} />
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {parsedPainPoints.length}+ Pain Points Extracted
                </h3>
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
                <CopyButton text={painPoints} className="text-sm" />
              </div>
            </div>
          </div>

          {expandedPainPoints && (
            <div className="bg-gray-50 p-3 sm:p-4 rounded-lg max-h-96 overflow-y-auto">
              <pre className="text-sm text-gray-800 whitespace-pre-wrap wrap-break-word">
                {painPoints}
              </pre>
            </div>
          )}

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 sm:p-4">
            <div className="flex items-start gap-3">
              <Lightbulb className="text-purple-600 shrink-0 mt-0.5" size={20} />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Step 4B: Generate Business Ideas
                </h3>
                <p className="text-sm text-gray-600">
                  AI will use strategic frameworks to generate potential solutions.
                </p>
              </div>
            </div>
          </div>

          <Button
            onClick={handleGenerateIdeas}
            disabled={generateMutation.isPending}
            loading={generateMutation.isPending}
            className="w-full sm:w-auto"
          >
            Generate Business Ideas
          </Button>

          {generateMutation.isError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              Error generating ideas. Please try again.
            </div>
          )}
        </div>
      )}

      {businessIdeas && (
        <div className="space-y-4">
          <div className="bg-linear-to-r from-purple-50 to-indigo-50 border-2 border-purple-500 rounded-lg p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
              <div className="flex items-start gap-3">
                <Lightbulb className="text-purple-600 shrink-0 mt-0.5" size={24} />
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                    {parsedIdeas.length} Business Ideas Generated
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Click on an idea below to select it
                  </p>
                </div>
              </div>
              <CopyButton text={businessIdeas} className="self-end sm:self-auto" />
            </div>
          </div>

          <div className="grid gap-3 sm:gap-4">
            {parsedIdeas.map((idea, idx) => {
              const isSelected = selectedIdea === idea.trim()
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedIdea(idea.trim())}
                  className={`text-left p-3 sm:p-4 rounded-lg border-2 transition-all ${
                    isSelected
                      ? 'border-purple-500 bg-purple-50 shadow-lg'
                      : 'border-gray-300 bg-white hover:border-purple-300 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        isSelected
                          ? 'border-purple-500 bg-purple-500'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="text-white" size={16} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-gray-900">Idea {idx + 1}</span>
                        {isSelected && (
                          <span className="text-xs bg-purple-500 text-white px-2 py-0.5 rounded-full">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap wrap-break-word line-clamp-4">
                        {idea}
                      </p>
                      {!isSelected && idea.length > 200 && (
                        <span className="text-xs text-indigo-600 mt-2 inline-block">
                          Click to view full idea...
                        </span>
                      )}
                    </div>
                  </div>
                  {isSelected && idea.length > 200 && (
                    <div className="mt-3 pt-3 border-t border-purple-200">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap wrap-break-word">
                        {idea}
                      </p>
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
              <pre className="text-sm text-gray-800 whitespace-pre-wrap wrap-break-word">
                {businessIdeas}
              </pre>
            </div>
          )}

          {!selectedIdea && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
              Please select a business idea above to continue to the next step.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
