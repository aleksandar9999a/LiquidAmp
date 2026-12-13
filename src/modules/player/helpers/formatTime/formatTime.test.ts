// Helpers
import { formatTime } from './formatTime'


describe('formatTime', () => {
  it('renders zero as 0:00', () => {
    expect(formatTime(0)).toBe('0:00')
  })

  it('pads the seconds', () => {
    expect(formatTime(65)).toBe('1:05')
  })

  it('drops the fraction', () => {
    expect(formatTime(61.9)).toBe('1:01')
  })

  it('renders a negative position as 0:00', () => {
    expect(formatTime(-3)).toBe('0:00')
  })
})
