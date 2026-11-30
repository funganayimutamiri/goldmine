import type { ComponentType } from 'react'
import type { StageSlug } from '../../journey/types'
import { MarketExplorationStep } from './stages/MarketExplorationStep'
import { MarketValidationStep } from './stages/MarketValidationStep'
import { DataGatheringStep } from './stages/DataGatheringStep'
import { ProcessDataStep } from './stages/ProcessDataStep'
import { TalkToCustomersStage } from './stages/TalkToCustomersStage'
import { TestDemandStage } from './stages/TestDemandStage'
import { FirstVersionStage } from './stages/FirstVersionStage'
import { SetUpStage } from './stages/SetUpStage'
import { SupportStage } from './stages/SupportStage'

export const STAGE_COMPONENTS: Record<StageSlug, ComponentType> = {
  'find-an-idea': MarketExplorationStep,
  'check-demand': MarketValidationStep,
  'research-customers': DataGatheringStep,
  'shape-your-idea': ProcessDataStep,
  'talk-to-customers': TalkToCustomersStage,
  'test-demand': TestDemandStage,
  'first-version': FirstVersionStage,
  'set-up': SetUpStage,
  support: SupportStage,
}
