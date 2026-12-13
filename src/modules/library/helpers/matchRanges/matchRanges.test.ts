// Helpers
import { matchRanges } from './matchRanges'


describe('matchRanges', () => {
  it('finds the start of a word', () => {
    expect(matchRanges('Neon Harbor', 'neo')).toEqual([{ start: 0, end: 3 }])
  })

  it('ignores the case of the query', () => {
    expect(matchRanges('Midnight Drive', 'DRIVE')).toEqual([{ start: 9, end: 14 }])
  })

  it('ignores accents on Latin letters', () => {
    expect(matchRanges('Beyoncé', 'beyonce')).toEqual([{ start: 0, end: 7 }])
  })

  it('ignores the breve on Cyrillic letters', () => {
    expect(matchRanges('Йордан', 'иор')).toEqual([{ start: 0, end: 3 }])
  })

  it('finds every match in the text', () => {
    expect(matchRanges('Neo Neon', 'neo')).toEqual([
      { start: 0, end: 3 },
      { start: 4, end: 7 },
    ])
  })

  it('maps a match past a decomposed accent back to the text', () => {
    expect(matchRanges('Cafe\u0301 Neon', 'neon')).toEqual([{ start: 6, end: 10 }])
  })

  it('finds nothing for a blank query', () => {
    expect(matchRanges('Neon Harbor', '  ')).toEqual([])
  })

  it('finds nothing when the text does not match', () => {
    expect(matchRanges('Neon Harbor', 'tokyo')).toEqual([])
  })
})
