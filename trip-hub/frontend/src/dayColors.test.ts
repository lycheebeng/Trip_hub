import { describe, expect, it } from 'vitest'
import { dayColor } from './dayColors'

describe('dayColor', () => {
  it('gives each day of a week its own line colour and wraps after day 7', () => {
    expect(dayColor(1)).toBe('#225b46')
    expect(dayColor(2)).toBe('#ac612d')
    expect(dayColor(7)).toBe('#735b4d')
    expect(dayColor(8)).toBe('#225b46')
    expect(new Set([1, 2, 3, 4, 5, 6, 7].map(dayColor)).size).toBe(7)
  })

  it('uses grey for places without a day', () => {
    expect(dayColor(null)).toBe('#808080')
  })
})
