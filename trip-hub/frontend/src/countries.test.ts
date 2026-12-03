import { describe, expect, it } from 'vitest'
import { COUNTRY_NAMES, currencyForCountry } from './countries'

describe('countries', () => {
  it('lists every ISO 3166-1 country once, sorted by English name', () => {
    expect(COUNTRY_NAMES).toHaveLength(249)
    expect(new Set(COUNTRY_NAMES).size).toBe(249)
    expect(COUNTRY_NAMES).toContain('Japan')
    expect([...COUNTRY_NAMES].sort((a, b) => a.localeCompare(b))).toEqual(COUNTRY_NAMES)
  })

  it('maps only currencies the app has a rate for, ignoring case and spaces', () => {
    expect(currencyForCountry(' singapore ')).toBe('SGD')
    expect(currencyForCountry('Malaysia')).toBe('MYR')
    expect(currencyForCountry('Thailand')).toBe('THB')
    expect(currencyForCountry('United Kingdom')).toBe('GBP')
    expect(currencyForCountry('Germany')).toBe('EUR')
    expect(currencyForCountry('Vietnam')).toBeUndefined()
    expect(currencyForCountry('Paris, France')).toBeUndefined()
  })
})
