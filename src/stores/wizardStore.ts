import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { persist, createJSONStorage } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { projectsService } from '../services/api/projects.service'

interface WizardState {
  // Project ID (server-side persistence)
  projectId: string | null

  // Step management
  currentStep: number
  completedSteps: number[]

  // Step 1: Market Exploration
  marketInput: string
  expandedMarkets: string
  selectedMarket: string

  // Step 2: Market Validation
  validationNotes: string
  isValidMarket: boolean

  // Step 3: Research gathered by the user (their own notes, or the example set)
  researchNotes: string

  // Step 4: Processing Results
  painPoints: string
  businessIdeas: string
  selectedIdea: string

  // Step 5: Final Prompt
  finalPrompt: string

  // Metadata
  createdAt: string
  lastSaved: string
  sessionId: string
}

interface WizardActions {
  // Navigation
  setStep: (step: number) => void
  nextStep: () => void
  previousStep: () => void
  markStepComplete: (step: number) => void

  // Data updates
  updateMarketInput: (input: string) => void
  setExpandedMarkets: (markets: string) => void
  setSelectedMarket: (market: string) => void

  updateValidation: (notes: string, isValid: boolean) => void

  setResearchNotes: (notes: string) => void

  setPainPoints: (points: string) => void
  setBusinessIdeas: (ideas: string) => void
  setSelectedIdea: (idea: string) => void

  setFinalPrompt: (prompt: string) => void

  // Project management
  setProjectId: (id: string) => void
  syncToServer: (step: number) => Promise<void>
  loadFromServer: (projectId: string) => Promise<void>

  // Utility
  resetWizard: () => void
  canProceed: (step: number) => boolean
  exportData: () => WizardState & WizardActions
  importData: (data: Partial<WizardState>) => void
}

const initialState: WizardState = {
  projectId: null,
  currentStep: 0,
  completedSteps: [],
  marketInput: '',
  expandedMarkets: '',
  selectedMarket: '',
  validationNotes: '',
  isValidMarket: false,
  researchNotes: '',
  painPoints: '',
  businessIdeas: '',
  selectedIdea: '',
  finalPrompt: '',
  createdAt: new Date().toISOString(),
  lastSaved: new Date().toISOString(),
  sessionId: crypto.randomUUID(),
}

// Debounced sync helper
let syncTimer: ReturnType<typeof setTimeout> | null = null
function debouncedSync(fn: () => Promise<void>, delay = 2000) {
  if (syncTimer) clearTimeout(syncTimer)
  syncTimer = setTimeout(() => fn().catch(console.error), delay)
}

export const useWizardStore = create<WizardState & WizardActions>()(
  persist(
    immer((set, get) => ({
      ...initialState,

      setStep: (step) => set({ currentStep: step }),

      nextStep: () => set((state) => {
        if (get().canProceed(state.currentStep)) {
          state.currentStep = Math.min(4, state.currentStep + 1)
          if (!state.completedSteps.includes(state.currentStep - 1)) {
            state.completedSteps.push(state.currentStep - 1)
          }
        }
      }),

      previousStep: () => set((state) => {
        state.currentStep = Math.max(0, state.currentStep - 1)
      }),

      markStepComplete: (step) => set((state) => {
        if (!state.completedSteps.includes(step)) {
          state.completedSteps.push(step)
        }
      }),

      updateMarketInput: (input) => {
        set({
          marketInput: input,
          lastSaved: new Date().toISOString()
        })
        debouncedSync(() => get().syncToServer(0))
      },

      setExpandedMarkets: (markets) => {
        set({
          expandedMarkets: markets,
          lastSaved: new Date().toISOString()
        })
        debouncedSync(() => get().syncToServer(0))
      },

      setSelectedMarket: (market) => {
        set({
          selectedMarket: market,
          lastSaved: new Date().toISOString()
        })
        debouncedSync(() => get().syncToServer(0))
      },

      updateValidation: (notes, isValid) => {
        set({
          validationNotes: notes,
          isValidMarket: isValid,
          lastSaved: new Date().toISOString()
        })
        debouncedSync(() => get().syncToServer(1))
      },

      setResearchNotes: (notes) => {
        set({
          researchNotes: notes,
          lastSaved: new Date().toISOString()
        })
        debouncedSync(() => get().syncToServer(2))
      },

      setPainPoints: (points) => {
        set({
          painPoints: points,
          lastSaved: new Date().toISOString()
        })
        debouncedSync(() => get().syncToServer(3))
      },

      setBusinessIdeas: (ideas) => {
        set({
          businessIdeas: ideas,
          lastSaved: new Date().toISOString()
        })
        debouncedSync(() => get().syncToServer(3))
      },

      setSelectedIdea: (idea) => {
        set({
          selectedIdea: idea,
          lastSaved: new Date().toISOString()
        })
        debouncedSync(() => get().syncToServer(3))
      },

      setFinalPrompt: (prompt) => {
        set({
          finalPrompt: prompt,
          lastSaved: new Date().toISOString()
        })
        debouncedSync(() => get().syncToServer(4))
      },

      // ── Server sync ──────────────────────────────────────────

      setProjectId: (id) => set({ projectId: id }),

      syncToServer: async (step: number) => {
        const state = get()
        if (!state.projectId) return

        const stepDataMap: Record<number, Record<string, unknown>> = {
          0: {
            marketInput: state.marketInput,
            expandedMarkets: state.expandedMarkets,
            selectedMarket: state.selectedMarket,
          },
          1: {
            validationNotes: state.validationNotes,
            isValidMarket: state.isValidMarket,
          },
          2: {
            researchNotes: state.researchNotes,
          },
          3: {
            painPoints: state.painPoints,
            businessIdeas: state.businessIdeas,
            selectedIdea: state.selectedIdea,
          },
          4: {
            finalPrompt: state.finalPrompt,
          },
        }

        try {
          await projectsService.saveStepData(
            state.projectId,
            step,
            stepDataMap[step] || {},
          )
        } catch (error) {
          console.error('Failed to sync step data to server:', error)
        }
      },

      loadFromServer: async (projectId: string) => {
        try {
          const project = await projectsService.get(projectId)
          const sd = project.step_data || {}

          set((state) => {
            state.projectId = projectId
            state.currentStep = project.current_step

            // Step 0
            const s0 = (sd[0] || {}) as Record<string, unknown>
            if (s0.marketInput) state.marketInput = s0.marketInput as string
            if (s0.expandedMarkets) state.expandedMarkets = s0.expandedMarkets as string
            if (s0.selectedMarket) state.selectedMarket = s0.selectedMarket as string

            // Step 1
            const s1 = (sd[1] || {}) as Record<string, unknown>
            if (s1.validationNotes) state.validationNotes = s1.validationNotes as string
            if (s1.isValidMarket !== undefined) state.isValidMarket = s1.isValidMarket as boolean

            // Step 2
            const s2 = (sd[2] || {}) as Record<string, unknown>
            // Projects saved before the rename stored this as redditThreads
            const notes = s2.researchNotes ?? s2.redditThreads
            if (notes) state.researchNotes = notes as string

            // Step 3
            const s3 = (sd[3] || {}) as Record<string, unknown>
            if (s3.painPoints) state.painPoints = s3.painPoints as string
            if (s3.businessIdeas) state.businessIdeas = s3.businessIdeas as string
            if (s3.selectedIdea) state.selectedIdea = s3.selectedIdea as string

            // Step 4
            const s4 = (sd[4] || {}) as Record<string, unknown>
            if (s4.finalPrompt) state.finalPrompt = s4.finalPrompt as string

            state.lastSaved = new Date().toISOString()
          })
        } catch (error) {
          console.error('Failed to load project from server:', error)
        }
      },

      // ── Utility ───────────────────────────────────────────────

      resetWizard: () => set({
        ...initialState,
        createdAt: new Date().toISOString(),
        sessionId: crypto.randomUUID(),
      }),

      canProceed: (step) => {
        const state = get()
        switch (step) {
          case 0:
            return !!state.selectedMarket
          case 1:
            return state.isValidMarket
          case 2:
            return !!state.researchNotes.trim()
          case 3:
            return !!state.selectedIdea.trim()
          case 4:
            return !!state.finalPrompt
          default:
            return false
        }
      },

      exportData: () => get(),

      importData: (data) => set((state) => ({
        ...state,
        ...data,
        lastSaved: new Date().toISOString(),
      })),
    })),
    {
      name: 'gold-mining-wizard',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      // v0 stored research as redditThreads plus automated validation/fetch data
      migrate: (persisted, version) => {
        const state = (persisted ?? {}) as Record<string, unknown>
        if (version < 1) {
          state.researchNotes = state.researchNotes ?? state.redditThreads ?? ''
          delete state.redditThreads
          delete state.autoFetchedThreads
          delete state.validationData
        }
        return state as unknown as WizardState & WizardActions
      },
      partialize: (state) => ({
        projectId: state.projectId,
        currentStep: state.currentStep,
        completedSteps: state.completedSteps,
        marketInput: state.marketInput,
        expandedMarkets: state.expandedMarkets,
        selectedMarket: state.selectedMarket,
        validationNotes: state.validationNotes,
        isValidMarket: state.isValidMarket,
        researchNotes: state.researchNotes,
        painPoints: state.painPoints,
        businessIdeas: state.businessIdeas,
        selectedIdea: state.selectedIdea,
        finalPrompt: state.finalPrompt,
        createdAt: state.createdAt,
        lastSaved: state.lastSaved,
        sessionId: state.sessionId,
      }),
    }
  )
)

// Selectors for performance
export const useCurrentStep = () => useWizardStore((s) => s.currentStep)
export const useMarketData = () => useWizardStore(useShallow((s) => ({
  input: s.marketInput,
  expanded: s.expandedMarkets,
  selected: s.selectedMarket,
})))
export const useValidationData = () => useWizardStore(useShallow((s) => ({
  notes: s.validationNotes,
  isValid: s.isValidMarket,
})))
