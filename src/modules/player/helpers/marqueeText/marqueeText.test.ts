// Helpers
import { marqueeText } from './marqueeText'


describe('marqueeText', () => {
  it('writes the classic number, artist, title and length line', () => {
    expect(marqueeText(3, 'Neon Harbor', 'Midnight Drive', 231)).toBe('3. NEON HARBOR - MIDNIGHT DRIVE (3:51)  ***  ')
  })

  it('shows 0:00 before the length is known', () => {
    expect(marqueeText(1, 'LiquidAmp', 'Test Tone', 0)).toBe('1. LIQUIDAMP - TEST TONE (0:00)  ***  ')
  })
})
