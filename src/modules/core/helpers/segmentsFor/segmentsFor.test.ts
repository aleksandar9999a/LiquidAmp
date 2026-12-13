// Helpers
import { segmentsFor } from './segmentsFor'


describe('segmentsFor', () => {
  it('lights all seven segments for an eight', () => {
    expect(segmentsFor('8')).toBe('abcdefg')
  })

  it('lights the two right segments for a one', () => {
    expect(segmentsFor('1')).toBe('bc')
  })

  it('lights only the middle segment for a minus', () => {
    expect(segmentsFor('-')).toBe('g')
  })

  it('leaves a space dark', () => {
    expect(segmentsFor(' ')).toBe('')
  })

  it('leaves an unknown character dark', () => {
    expect(segmentsFor('x')).toBe('')
  })
})
