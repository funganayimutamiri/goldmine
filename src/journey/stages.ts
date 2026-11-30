import type { JourneySnapshot, StageDef, StageRequirement, StageSlug } from './types'

const has = (value: string) => value.trim().length > 0
const done = (slug: StageSlug) => (s: JourneySnapshot) => s.doneStages.includes(slug)

const needMarket = (s: JourneySnapshot): StageRequirement | null =>
  has(s.selectedMarket)
    ? null
    : { message: 'Pick a market first, so everything here is about something specific.', linkSlug: 'find-an-idea' }

const needIdea = (s: JourneySnapshot): StageRequirement | null =>
  has(s.selectedIdea)
    ? null
    : { message: 'Choose an idea first. This stage is built around it.', linkSlug: 'shape-your-idea' }

export const STAGES: StageDef[] = [
  {
    number: 1,
    slug: 'find-an-idea',
    title: 'Find an idea',
    summary: 'Browse markets and pick one to explore.',
    why: 'Start with a group of people and the problems they have, not with a product.',
    completion: 'derived',
    isComplete: (s) => has(s.selectedMarket),
  },
  {
    number: 2,
    slug: 'check-demand',
    title: 'Check demand',
    summary: 'Use free tools to check enough people want this.',
    why: 'Fifteen minutes here can save months building something nobody is looking for.',
    completion: 'derived',
    isComplete: (s) => s.isValidMarket,
    requires: needMarket,
  },
  {
    number: 3,
    slug: 'research-customers',
    title: 'Research customers',
    summary: 'Find out what problems people describe, in their own words.',
    why: 'The best ideas come from problems people already complain about.',
    completion: 'derived',
    isComplete: (s) => has(s.researchNotes),
    requires: needMarket,
  },
  {
    number: 4,
    slug: 'shape-your-idea',
    title: 'Shape your idea',
    summary: 'Turn the problems you found into business ideas and pick one.',
    why: 'Pick the idea that solves a common, painful problem for people you can reach.',
    completion: 'derived',
    isComplete: (s) => has(s.selectedIdea),
    requires: (s) =>
      has(s.researchNotes) || has(s.ownIdea)
        ? null
        : { message: 'Add your research notes first, then come back to turn them into ideas.', linkSlug: 'research-customers' },
  },
  {
    number: 5,
    slug: 'talk-to-customers',
    title: 'Talk to customers',
    summary: 'Have short conversations to check the problem is real.',
    why: 'Real conversations show whether people care enough to pay.',
    completion: 'manual',
    isComplete: done('talk-to-customers'),
    canMarkDone: (s) => has(s.interviewNotes),
    markDoneHint: 'Add notes from your conversations first.',
    requires: needIdea,
  },
  {
    number: 6,
    slug: 'test-demand',
    title: 'Test demand cheaply',
    summary: 'Put up a simple page or offer and see who signs up.',
    why: 'Set a target first, then see whether real people take action.',
    completion: 'manual',
    isComplete: done('test-demand'),
    canMarkDone: (s) => has(s.testResults),
    markDoneHint: 'Write down what happened first.',
    requires: needIdea,
  },
  {
    number: 7,
    slug: 'first-version',
    title: 'Plan a first version',
    summary: 'Decide the smallest thing you could sell now, and at what price.',
    why: 'Start small, sell early and learn before you spend.',
    completion: 'manual',
    isComplete: done('first-version'),
    canMarkDone: (s) => has(s.firstVersionPlan),
    markDoneHint: 'Add your plan first.',
    requires: needIdea,
  },
  {
    number: 8,
    slug: 'set-up',
    title: 'Set up the business',
    summary: 'Register, sort the tax basics and run it properly.',
    why: 'Getting the basics right early avoids fines and stress later.',
    completion: 'manual',
    isComplete: done('set-up'),
    canMarkDone: () => true,
  },
  {
    number: 9,
    slug: 'support',
    title: 'Find support & funding',
    summary: 'Free help, grants and loans across the UK, with Sheffield in depth.',
    why: "You don't have to do it alone, and much of the best help is free.",
    completion: 'manual',
    isComplete: done('support'),
    canMarkDone: () => true,
  },
]

export function isStageSlug(slug: string | undefined): slug is StageSlug {
  return STAGES.some((stage) => stage.slug === slug)
}

export function getStage(slug: StageSlug): StageDef {
  const stage = STAGES.find((s) => s.slug === slug)
  if (!stage) throw new Error(`Unknown stage: ${slug}`)
  return stage
}

export function getNextStage(slug: StageSlug): StageDef | undefined {
  return STAGES[STAGES.findIndex((s) => s.slug === slug) + 1]
}

export function stagePath(slug: StageSlug): string {
  return `/stages/${slug}`
}
