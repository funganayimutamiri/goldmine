import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { projectsService } from '../services/api/projects.service'
import { JOURNEY_STORE_VERSION, migrateJourneyState } from '../journey/migrate'
import { splitIdeas } from '../journey/ideas'
import type { JourneySnapshot, StageSlug } from '../journey/types'

interface JourneyState extends JourneySnapshot {
  // Project ID (server-side persistence)
  projectId: string | null

  // Stage 1 extras
  marketInput: string
  expandedMarkets: string

  // Stage 6 extras
  testDeadline: string
  testChannels: string[]

  // Optional AI drafting; everything works without it
  aiEnabled: boolean

  // Metadata
  createdAt: string
  lastSaved: string
  sessionId: string
}

interface JourneyActions {
  updateMarketInput: (input: string) => void
  setExpandedMarkets: (markets: string) => void
  setSelectedMarket: (market: string) => void

  updateValidation: (notes: string, isValid: boolean) => void

  setResearchNotes: (notes: string) => void

  setOwnIdea: (idea: string) => void
  setPainPoints: (points: string) => void
  setBusinessIdeas: (ideas: string) => void
  setSelectedIdea: (idea: string) => void

  setInterviewScript: (script: string) => void
  setInterviewNotes: (notes: string) => void
  setInterviewSummary: (summary: string) => void

  setFinalPrompt: (prompt: string) => void
  setTestGoal: (goal: string) => void
  setTestDeadline: (deadline: string) => void
  toggleTestChannel: (channel: string) => void
  setTestResults: (results: string) => void

  setFirstVersionPlan: (plan: string) => void

  toggleSetupItem: (id: string) => void
  setStageDone: (slug: StageSlug, isDone: boolean) => void

  setAiEnabled: (enabled: boolean) => void

  // Project management
  setProjectId: (id: string) => void
  syncToServer: (stageIndex: number) => Promise<void>
  loadFromServer: (projectId: string) => Promise<void>

  resetJourney: () => void
}

type JourneyStore = JourneyState & JourneyActions

const freshState = (): JourneyState => ({
  projectId: null,
  marketInput: '',
  expandedMarkets: '',
  selectedMarket: '',
  validationNotes: '',
  isValidMarket: false,
  researchNotes: '',
  ownIdea: '',
  painPoints: '',
  businessIdeas: '',
  selectedIdea: '',
  interviewScript: '',
  interviewNotes: '',
  interviewSummary: '',
  finalPrompt: '',
  testGoal: '',
  testDeadline: '',
  testChannels: [],
  testResults: '',
  firstVersionPlan: '',
  setupChecked: [],
  doneStages: [],
  aiEnabled: false,
  createdAt: new Date().toISOString(),
  lastSaved: new Date().toISOString(),
  sessionId: crypto.randomUUID(),
})

// Which fields are saved under each stage index (0-8) when syncing to the server.
// Index 8 also carries overall progress.
const STAGE_FIELDS: (keyof JourneyState)[][] = [
  ['marketInput', 'expandedMarkets', 'selectedMarket', 'ownIdea'],
  ['validationNotes', 'isValidMarket'],
  ['researchNotes'],
  ['painPoints', 'businessIdeas', 'selectedIdea'],
  ['interviewScript', 'interviewNotes', 'interviewSummary'],
  ['finalPrompt', 'testGoal', 'testDeadline', 'testChannels', 'testResults'],
  ['firstVersionPlan'],
  ['setupChecked'],
  ['doneStages'],
]

// Debounced sync helper
let syncTimer: ReturnType<typeof setTimeout> | null = null
function debouncedSync(fn: () => Promise<void>, delay = 2000) {
  if (syncTimer) clearTimeout(syncTimer)
  syncTimer = setTimeout(() => fn().catch(console.error), delay)
}

function toggle(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

export const useJourneyStore = create<JourneyStore>()(
  persist(
    immer((set, get) => {
      const save = (patch: Partial<JourneyState>, stageIndex: number) => {
        set({ ...patch, lastSaved: new Date().toISOString() })
        debouncedSync(() => get().syncToServer(stageIndex))
      }

      return {
        ...freshState(),

        updateMarketInput: (input) => save({ marketInput: input }, 0),
        setExpandedMarkets: (markets) => save({ expandedMarkets: markets }, 0),
        setSelectedMarket: (market) => save({ selectedMarket: market }, 0),

        updateValidation: (notes, isValid) => save({ validationNotes: notes, isValidMarket: isValid }, 1),

        setResearchNotes: (notes) => save({ researchNotes: notes }, 2),

        // Keep the chosen idea in step when the user edits their own idea
        setOwnIdea: (idea) => {
          const { ownIdea, selectedIdea } = get()
          const ownIdeaSelected = ownIdea.trim() !== '' && selectedIdea === ownIdea
          save({ ownIdea: idea, ...(ownIdeaSelected ? { selectedIdea: idea } : {}) }, 0)
        },
        setPainPoints: (points) => save({ painPoints: points }, 3),
        // New ideas replace the old list; drop a selection that no longer exists
        setBusinessIdeas: (ideas) => {
          const { selectedIdea, ownIdea } = get()
          const stillValid =
            selectedIdea === '' ||
            (ownIdea.trim() !== '' && selectedIdea === ownIdea) ||
            splitIdeas(ideas).includes(selectedIdea.trim())
          save({ businessIdeas: ideas, ...(stillValid ? {} : { selectedIdea: '' }) }, 3)
        },
        setSelectedIdea: (idea) => save({ selectedIdea: idea }, 3),

        setInterviewScript: (script) => save({ interviewScript: script }, 4),
        setInterviewNotes: (notes) => save({ interviewNotes: notes }, 4),
        setInterviewSummary: (summary) => save({ interviewSummary: summary }, 4),

        setFinalPrompt: (prompt) => save({ finalPrompt: prompt }, 5),
        setTestGoal: (goal) => save({ testGoal: goal }, 5),
        setTestDeadline: (deadline) => save({ testDeadline: deadline }, 5),
        toggleTestChannel: (channel) => save({ testChannels: toggle(get().testChannels, channel) }, 5),
        setTestResults: (results) => save({ testResults: results }, 5),

        setFirstVersionPlan: (plan) => save({ firstVersionPlan: plan }, 6),

        toggleSetupItem: (id) => save({ setupChecked: toggle(get().setupChecked, id) }, 7),
        setStageDone: (slug, isDone) => {
          const current = get().doneStages
          if (current.includes(slug) === isDone) return
          save({ doneStages: isDone ? [...current, slug] : current.filter((s) => s !== slug) }, 8)
        },

        setAiEnabled: (enabled) => set({ aiEnabled: enabled }),

        // ── Server sync ──────────────────────────────────────────

        setProjectId: (id) => set({ projectId: id }),

        syncToServer: async (stageIndex) => {
          const state = get()
          if (!state.projectId) return

          const fields = STAGE_FIELDS[stageIndex] ?? []
          const data = Object.fromEntries(fields.map((field) => [field, state[field]]))

          try {
            await projectsService.saveStepData(state.projectId, stageIndex, data)
          } catch (error) {
            console.error('Failed to sync stage data to server:', error)
          }
        },

        loadFromServer: async (projectId) => {
          try {
            const project = await projectsService.get(projectId)
            const stepData = project.step_data || {}

            set((state) => {
              state.projectId = projectId
              STAGE_FIELDS.forEach((fields, index) => {
                const saved = (stepData[index] || {}) as Record<string, unknown>
                // Projects saved before the rename stored research as redditThreads
                if (index === 2 && saved.researchNotes === undefined && saved.redditThreads !== undefined) {
                  saved.researchNotes = saved.redditThreads
                }
                for (const field of fields) {
                  if (saved[field] !== undefined) {
                    ;(state as Record<string, unknown>)[field] = saved[field]
                  }
                }
              })
              state.lastSaved = new Date().toISOString()
            })
          } catch (error) {
            console.error('Failed to load project from server:', error)
          }
        },

        resetJourney: () => {
          if (syncTimer) clearTimeout(syncTimer)
          syncTimer = null
          // Starting over clears the journey but keeps the AI preference
          set({ ...freshState(), aiEnabled: get().aiEnabled })
        },
      }
    }),
    {
      name: 'gold-mining-wizard',
      storage: createJSONStorage(() => localStorage),
      version: JOURNEY_STORE_VERSION,
      migrate: (persisted, version) => migrateJourneyState(persisted, version) as unknown as JourneyStore,
      partialize: (state) => ({
        projectId: state.projectId,
        marketInput: state.marketInput,
        expandedMarkets: state.expandedMarkets,
        selectedMarket: state.selectedMarket,
        validationNotes: state.validationNotes,
        isValidMarket: state.isValidMarket,
        researchNotes: state.researchNotes,
        ownIdea: state.ownIdea,
        painPoints: state.painPoints,
        businessIdeas: state.businessIdeas,
        selectedIdea: state.selectedIdea,
        interviewScript: state.interviewScript,
        interviewNotes: state.interviewNotes,
        interviewSummary: state.interviewSummary,
        finalPrompt: state.finalPrompt,
        testGoal: state.testGoal,
        testDeadline: state.testDeadline,
        testChannels: state.testChannels,
        testResults: state.testResults,
        firstVersionPlan: state.firstVersionPlan,
        setupChecked: state.setupChecked,
        doneStages: state.doneStages,
        aiEnabled: state.aiEnabled,
        createdAt: state.createdAt,
        lastSaved: state.lastSaved,
        sessionId: state.sessionId,
      }),
    }
  )
)
