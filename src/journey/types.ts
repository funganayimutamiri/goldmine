export type StageSlug =
  | 'find-an-idea'
  | 'check-demand'
  | 'research-customers'
  | 'shape-your-idea'
  | 'talk-to-customers'
  | 'test-demand'
  | 'first-version'
  | 'set-up'
  | 'support'

// The parts of the journey store that stage status and requirements depend on
export interface JourneySnapshot {
  selectedMarket: string
  validationNotes: string
  isValidMarket: boolean
  researchNotes: string
  ownIdea: string
  painPoints: string
  businessIdeas: string
  selectedIdea: string
  interviewScript: string
  interviewNotes: string
  interviewSummary: string
  finalPrompt: string
  testGoal: string
  testResults: string
  firstVersionPlan: string
  setupChecked: string[]
  doneStages: string[]
}

export interface StageRequirement {
  message: string
  linkSlug: StageSlug
}

export interface StageDef {
  number: number
  slug: StageSlug
  title: string
  // Shown on the journey map
  summary: string
  // One line at the top of the stage page
  why: string
  completion: 'derived' | 'manual'
  isComplete: (s: JourneySnapshot) => boolean
  // Manual stages only: whether "Mark as done" can be pressed yet
  canMarkDone?: (s: JourneySnapshot) => boolean
  // Shown while "Mark as done" isn't available yet
  markDoneHint?: string
  // Returns what's missing before this stage makes sense, or null
  requires?: (s: JourneySnapshot) => StageRequirement | null
}

export type StageStatus = 'done' | 'current' | 'todo'
