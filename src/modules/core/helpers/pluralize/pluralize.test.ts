// Helpers
import { pluralize } from './pluralize'


describe('pluralize', () => {
  it('uses the single form for one', () => {
    expect(pluralize(1, 'song', 'songs')).toBe('1 song')
  })

  it('uses the plural form for many', () => {
    expect(pluralize(14, 'песен', 'песни')).toBe('14 песни')
  })

  it('uses the plural form for none', () => {
    expect(pluralize(0, 'album', 'albums')).toBe('0 albums')
  })
})
