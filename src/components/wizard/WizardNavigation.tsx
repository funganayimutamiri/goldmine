import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useWizardStore } from '../../stores/wizardStore'
import { Button } from '../ui/Button'

export function WizardNavigation() {
  const currentStep = useWizardStore((s) => s.currentStep)
  const previousStep = useWizardStore((s) => s.previousStep)
  const nextStep = useWizardStore((s) => s.nextStep)

  const isFirstStep = currentStep === 0
  const isLastStep = currentStep === 4
  // Subscribe to the result so the button updates as step data changes
  const canGoNext = useWizardStore((s) => s.canProceed(s.currentStep))

  return (
    <div className="flex justify-between">
      <Button
        onClick={previousStep}
        disabled={isFirstStep}
        variant="secondary"
        icon={<ChevronLeft size={20} />}
      >
        Previous
      </Button>

      <Button
        onClick={nextStep}
        disabled={isLastStep || !canGoNext}
        variant="primary"
        icon={<ChevronRight size={20} />}
      >
        Next
      </Button>
    </div>
  )
}
