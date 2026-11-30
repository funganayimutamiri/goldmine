export const JOURNEY_STORE_VERSION = 2

// Upgrades state saved by older versions of the app.
// v0: research was stored as redditThreads, plus automated fetch/validation data
// v1: linear wizard with currentStep/completedSteps
// v2: journey map; stage completion is derived or stored in doneStages
export function migrateJourneyState(persisted: unknown, version: number): Record<string, unknown> {
  const state = { ...((persisted ?? {}) as Record<string, unknown>) }

  if (version < 1) {
    state.researchNotes = state.researchNotes ?? state.redditThreads ?? ''
    delete state.redditThreads
    delete state.autoFetchedThreads
    delete state.validationData
  }

  if (version < 2) {
    delete state.currentStep
    delete state.completedSteps
  }

  return state
}
