import { describe, expect, it } from 'vitest'
import { conversationGuide, landingPageOutline, topProblems } from './templates'

describe('no-AI templates', () => {
  it('pulls the first problems out of pain-point notes', () => {
    const notes = '## Overview\n\n- Plans fall apart midweek\n* Portions too small\n1. Cancelling is fiddly\n\n'
    expect(topProblems(notes)).toEqual(['Overview', 'Plans fall apart midweek', 'Portions too small', 'Cancelling is fiddly'])
    expect(topProblems('a\nb\nc', 2)).toEqual(['a', 'b'])
  })

  it('fills the conversation guide with the idea and market', () => {
    const guide = conversationGuide('Busy parents', 'Meal plans for shift work\nmore detail')
    expect(guide).toContain('Conversation guide: Meal plans for shift work')
    expect(guide).toContain("Who it's for: Busy parents")
    expect(guide).not.toContain('more detail')
  })

  it('copes with missing inputs', () => {
    expect(conversationGuide('', '')).toContain('your idea')
    expect(landingPageOutline('', '', '')).toContain('(add the problems you found)')
  })

  it('lists research problems in the landing page outline', () => {
    const outline = landingPageOutline('Busy parents', 'Meal plans', '- Plans fall apart\n- Portions too small')
    expect(outline).toContain('- Plans fall apart\n- Portions too small')
    expect(outline).toContain('this idea: Meal plans')
  })
})
