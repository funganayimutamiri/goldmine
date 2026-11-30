import { STAGES } from './stages'
import type { JourneySnapshot, StageStatus } from './types'

export function completedFlags(s: JourneySnapshot): boolean[] {
  return STAGES.map((stage) => stage.isComplete(s))
}

// The stage to suggest next: the first unfinished stage after the furthest one
// finished, so someone who joined at stage 4 isn't sent back to stage 2.
// Falls back to the first unfinished stage; null when everything is done.
export function currentStageIndex(s: JourneySnapshot): number | null {
  const flags = completedFlags(s)
  const furthest = flags.lastIndexOf(true)
  const after = flags.findIndex((complete, i) => !complete && i > furthest)
  if (after !== -1) return after
  const first = flags.indexOf(false)
  return first === -1 ? null : first
}

export function stageStatuses(s: JourneySnapshot): StageStatus[] {
  const flags = completedFlags(s)
  const current = currentStageIndex(s)
  return flags.map((complete, i) => (complete ? 'done' : i === current ? 'current' : 'todo'))
}

export function hasStarted(s: JourneySnapshot): boolean {
  const text = [
    s.selectedMarket,
    s.validationNotes,
    s.researchNotes,
    s.ownIdea,
    s.painPoints,
    s.businessIdeas,
    s.selectedIdea,
    s.interviewScript,
    s.interviewNotes,
    s.interviewSummary,
    s.finalPrompt,
    s.testGoal,
    s.testResults,
    s.firstVersionPlan,
  ]
  return (
    text.some((value) => value.trim().length > 0) ||
    s.isValidMarket ||
    s.setupChecked.length > 0 ||
    s.doneStages.length > 0
  )
}
