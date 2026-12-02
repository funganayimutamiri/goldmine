import { describe, expect, it } from 'vitest'
import { SETUP_SECTIONS, UK_SETUP } from './ukSetup'
import { LOCAL_AREAS, SUPPORT_SCHEMES } from './supportSchemes'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function isValidIsoDate(value: string) {
  if (!ISO_DATE.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function expectDates(lastChecked: string, reviewBy: string) {
  expect(isValidIsoDate(lastChecked)).toBe(true)
  expect(isValidIsoDate(reviewBy)).toBe(true)
  expect(reviewBy > lastChecked).toBe(true)
}

describe('UK set-up checklist', () => {
  it('has unique ids', () => {
    const ids = UK_SETUP.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(UK_SETUP)('$id is complete', (item) => {
    expect(item.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    expect(item.title.trim()).not.toBe('')
    expect(item.body.trim()).not.toBe('')
    expect(SETUP_SECTIONS).toContain(item.section)
    expect(item.links.length).toBeGreaterThan(0)
    for (const link of item.links) {
      expect(link.label.trim()).not.toBe('')
      expect(link.url.startsWith('https://')).toBe(true)
    }
    expectDates(item.lastChecked, item.reviewBy)
  })
})

describe('support schemes', () => {
  it('has unique ids', () => {
    const ids = SUPPORT_SCHEMES.map((scheme) => scheme.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(SUPPORT_SCHEMES)('$id is complete', (scheme) => {
    for (const field of [scheme.name, scheme.provider, scheme.offer, scheme.eligibility]) {
      expect(field.trim()).not.toBe('')
    }
    expect(scheme.url.startsWith('https://')).toBe(true)
    expectDates(scheme.lastChecked, scheme.reviewBy)
  })

  it('has at least one scheme for every local area', () => {
    for (const area of LOCAL_AREAS) {
      expect(SUPPORT_SCHEMES.some((scheme) => scheme.area === area)).toBe(true)
    }
  })
})

describe('no contact details in data files', () => {
  // Phone numbers and email addresses are left out on purpose: people find them on the
  // provider's own page, and the data stays free of anything that looks like personal data
  const phone = /\b0\d{2,4}[ -]?\d{2,4}[ -]?\d{2,4}\b/
  const email = /[\w.+-]+@[\w-]+\.[\w.]+/

  it('has no phone numbers or email addresses', () => {
    const text = JSON.stringify([SUPPORT_SCHEMES, UK_SETUP])
    expect(text).not.toMatch(phone)
    expect(text).not.toMatch(email)
  })
})
