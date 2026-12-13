// Helpers
import { svgId } from './svgId'


describe('svgId', () => {
  it('drops the symbols React puts around an id', () => {
    expect(svgId('«r1»', 'base')).toBe('svgr1base')
  })

  it('drops the colons of an older React id', () => {
    expect(svgId(':r12:', 'glow0')).toBe('svgr12glow0')
  })

  it('keeps two parts of one component apart', () => {
    expect(svgId('_r_3_', 'a')).not.toBe(svgId('_r_3_', 'b'))
  })
})
