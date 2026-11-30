import { describe, expect, it } from 'vitest'
import { STAGES, getNextStage, isStageSlug } from './stages'
import { currentStageIndex, hasStarted, stageStatuses } from './status'
import { JOURNEY_STORE_VERSION, migrateJourneyState } from './migrate'
import { formatDate, isPastReview } from './dates'
import { splitIdeas } from './ideas'
import type { JourneySnapshot } from './types'

const empty: JourneySnapshot = {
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
  testResults: '',
  firstVersionPlan: '',
  setupChecked: [],
  doneStages: [],
}

const snap = (overrides: Partial<JourneySnapshot>): JourneySnapshot => ({ ...empty, ...overrides })

describe('stage registry', () => {
  it('numbers stages 1 to 9 in order with unique slugs', () => {
    expect(STAGES.map((s) => s.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(new Set(STAGES.map((s) => s.slug)).size).toBe(STAGES.length)
  })

  it('gives manual stages a mark-done rule and derived stages none', () => {
    for (const stage of STAGES) {
      expect(stage.completion === 'manual').toBe(stage.canMarkDone !== undefined)
    }
  })

  it('recognises slugs and finds the next stage', () => {
    expect(isStageSlug('check-demand')).toBe(true)
    expect(isStageSlug('nope')).toBe(false)
    expect(isStageSlug(undefined)).toBe(false)
    expect(getNextStage('find-an-idea')?.slug).toBe('check-demand')
    expect(getNextStage('support')).toBeUndefined()
  })

  it('points stages to what they need', () => {
    const byslug = Object.fromEntries(STAGES.map((s) => [s.slug, s]))
    expect(byslug['check-demand'].requires?.(empty)?.linkSlug).toBe('find-an-idea')
    expect(byslug['shape-your-idea'].requires?.(empty)?.linkSlug).toBe('research-customers')
    expect(byslug['shape-your-idea'].requires?.(snap({ ownIdea: 'Meal plans' }))).toBeNull()
    expect(byslug['talk-to-customers'].requires?.(empty)?.linkSlug).toBe('shape-your-idea')
    expect(byslug['set-up'].requires).toBeUndefined()
  })
})

describe('journey status', () => {
  it('starts at stage 1 with nothing done', () => {
    expect(currentStageIndex(empty)).toBe(0)
    expect(stageStatuses(empty)[0]).toBe('current')
    expect(hasStarted(empty)).toBe(false)
  })

  it('suggests the stage after the furthest one finished', () => {
    // Joined with existing research: market + notes + chosen idea, demand not checked
    const s = snap({ selectedMarket: 'Pet care', researchNotes: 'notes', selectedIdea: 'Idea A' })
    expect(currentStageIndex(s)).toBe(4) // talk-to-customers, not check-demand
    const statuses = stageStatuses(s)
    expect(statuses[1]).toBe('todo')
    expect(statuses[3]).toBe('done')
    expect(statuses[4]).toBe('current')
  })

  it('falls back to the first unfinished stage when later ones are done', () => {
    const s = snap({ doneStages: ['support'] })
    expect(currentStageIndex(s)).toBe(0)
  })

  it('reports everything done', () => {
    const s = snap({
      selectedMarket: 'Pet care',
      isValidMarket: true,
      researchNotes: 'notes',
      selectedIdea: 'Idea A',
      doneStages: ['talk-to-customers', 'test-demand', 'first-version', 'set-up', 'support'],
    })
    expect(currentStageIndex(s)).toBeNull()
    expect(stageStatuses(s).every((status) => status === 'done')).toBe(true)
  })

  it('treats manual stages as done only when marked', () => {
    const s = snap({ selectedIdea: 'Idea A', interviewNotes: 'heard things' })
    expect(stageStatuses(s)[4]).not.toBe('done')
  })

  it('counts any saved data as started', () => {
    expect(hasStarted(snap({ doneStages: ['set-up'] }))).toBe(true)
    expect(hasStarted(snap({ setupChecked: ['register'] }))).toBe(true)
    expect(hasStarted(snap({ ownIdea: 'Meal plans' }))).toBe(true)
    expect(hasStarted(snap({ selectedMarket: '   ' }))).toBe(false)
  })
})

describe('store migration', () => {
  it('is at version 2', () => {
    expect(JOURNEY_STORE_VERSION).toBe(2)
  })

  it('upgrades v0 research and drops fetch data and wizard steps', () => {
    const migrated = migrateJourneyState(
      { redditThreads: 'old notes', autoFetchedThreads: [], validationData: {}, currentStep: 2, completedSteps: [0, 1], selectedMarket: 'Pet care' },
      0,
    )
    expect(migrated).toEqual({ researchNotes: 'old notes', selectedMarket: 'Pet care' })
  })

  it('keeps existing research notes over the old field', () => {
    expect(migrateJourneyState({ researchNotes: 'new', redditThreads: 'old' }, 0).researchNotes).toBe('new')
  })

  it('drops wizard step tracking from v1', () => {
    const migrated = migrateJourneyState({ currentStep: 3, completedSteps: [0, 1, 2], selectedIdea: 'Idea A' }, 1)
    expect(migrated).toEqual({ selectedIdea: 'Idea A' })
  })

  it('leaves v2 state alone and copes with nothing saved', () => {
    expect(migrateJourneyState({ selectedIdea: 'Idea A' }, 2)).toEqual({ selectedIdea: 'Idea A' })
    expect(migrateJourneyState(undefined, 0)).toEqual({ researchNotes: '' })
  })
})

describe('helpers', () => {
  it('flags entries past their re-check date', () => {
    expect(isPastReview('2027-03-31', '2027-04-01')).toBe(true)
    expect(isPastReview('2027-03-31', '2027-03-31')).toBe(false)
  })

  it('formats dates the UK way', () => {
    expect(formatDate('2026-11-30')).toBe('30 Nov 2026')
  })

  it('splits generated ideas on blank lines', () => {
    expect(splitIdeas('A\nmore A\n\n\nB\n\n  ')).toEqual(['A\nmore A', 'B'])
  })
})
