// Helpers
import { padTime } from './padTime'


describe('padTime', () => {
  it('pads the minutes to two digits like the deck LCD', () => {
    expect(padTime(167)).toBe('02:47')
  })

  it('renders zero as 00:00', () => {
    expect(padTime(0)).toBe('00:00')
  })

  it('keeps an hour of minutes', () => {
    expect(padTime(3522)).toBe('58:42')
  })

  it('drops the fraction', () => {
    expect(padTime(3.9)).toBe('00:03')
  })

  it('renders a negative time as 00:00', () => {
    expect(padTime(-4)).toBe('00:00')
  })
})
