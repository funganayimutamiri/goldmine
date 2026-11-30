import { Search, TrendingUp, MessageSquare, Lightbulb, FileText, Check } from 'lucide-react'
import { useWizardStore } from '../../stores/wizardStore'
import type { WizardStep } from '../../types'

const steps: WizardStep[] = [
  { id: 0, name: 'Market Exploration', icon: Search },
  { id: 1, name: 'Market Validation', icon: TrendingUp },
  { id: 2, name: 'Data Gathering', icon: MessageSquare },
  { id: 3, name: 'Process Data', icon: Lightbulb },
  { id: 4, name: 'Landing Page Prompt', icon: FileText },
]

export function WizardProgress() {
  const currentStep = useWizardStore((s) => s.currentStep)
  const completedSteps = useWizardStore((s) => s.completedSteps)

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex justify-between items-center">
        {steps.map((step, idx) => {
          const Icon = step.icon
          const isCompleted = completedSteps.includes(step.id)
          const isCurrent = idx === currentStep

          return (
            <div key={step.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`
                    w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-colors
                    ${isCompleted
                      ? 'bg-green-500 text-white'
                      : isCurrent
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-200 text-gray-400'
                    }
                  `}
                >
                  {isCompleted ? <Check size={24} /> : <Icon size={24} />}
                </div>
                <span
                  className={`
                    text-sm text-center transition-colors
                    ${isCurrent ? 'font-semibold text-indigo-600' : 'text-gray-600'}
                  `}
                >
                  {step.name}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`
                    h-1 flex-1 mx-2 transition-colors
                    ${isCompleted ? 'bg-green-500' : 'bg-gray-200'}
                  `}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
