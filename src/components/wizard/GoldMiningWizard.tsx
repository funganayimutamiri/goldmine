import { useWizardStore } from '../../stores/wizardStore'
import { WizardProgress } from './WizardProgress'
import { WizardNavigation } from './WizardNavigation'
import { MarketExplorationStep } from './steps/MarketExplorationStep'
import { MarketValidationStep } from './steps/MarketValidationStep'
import { DataGatheringStep } from './steps/DataGatheringStep'
import { ProcessDataStep } from './steps/ProcessDataStep'
import { LandingPageStep } from './steps/LandingPageStep'
import { Link } from 'react-router-dom'
import { BarChart3 } from 'lucide-react'

export function GoldMiningWizard() {
  const currentStep = useWizardStore((s) => s.currentStep)

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Goldmine
            </h1>
          </div>
          <p className="text-gray-600 mb-4">
            Research a market, find real customer problems, and turn them into a business idea
          </p>
          <Link
            to="/costs"
            className="inline-flex items-center px-4 py-2 bg-linear-to-r from-orange-500 to-yellow-500 text-white font-medium rounded-lg hover:from-orange-600 hover:to-yellow-600 transition-all shadow-xs"
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            API Costs
          </Link>
        </div>

        {/* Progress Steps */}
        <WizardProgress />

        {/* Step Content */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-6 min-h-[500px]">
          {currentStep === 0 && <MarketExplorationStep />}
          {currentStep === 1 && <MarketValidationStep />}
          {currentStep === 2 && <DataGatheringStep />}
          {currentStep === 3 && <ProcessDataStep />}
          {currentStep === 4 && <LandingPageStep />}
        </div>

        {/* Navigation */}
        <WizardNavigation />
      </div>
    </div>
  )
}
