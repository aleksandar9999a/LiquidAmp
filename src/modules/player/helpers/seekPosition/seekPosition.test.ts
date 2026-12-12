// UI
import { seekPosition } from './seekPosition'


const barWidth = 200
const toneDuration = 8

describe('seekPosition', () => {
  it('returns the position at the middle of the bar', () => {
    expect(seekPosition(100, barWidth, toneDuration)).toBe(4)
  })

  it('stays at the end when the tap is past the bar', () => {
    expect(seekPosition(250, barWidth, toneDuration)).toBe(toneDuration)
  })

  it('stays at the start when the tap is before the bar', () => {
    expect(seekPosition(-10, barWidth, toneDuration)).toBe(0)
  })

  it('returns 0 when the bar has no width', () => {
    expect(seekPosition(40, 0, toneDuration)).toBe(0)
  })

  it('returns 0 when the tone has no duration', () => {
    expect(seekPosition(40, barWidth, 0)).toBe(0)
  })
})
