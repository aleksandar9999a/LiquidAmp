// DataSources
import { paletteFor } from './paletteDataSource'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'


describe('paletteDataSource', () => {
  it('uses LCD green for the glass display', () => {
    expect(paletteFor(GlassMode.Glass).lcd).toBe('#3CFF6B')
  })

  it('uses amp amber for the glass brand', () => {
    expect(paletteFor(GlassMode.Glass).amber).toBe('#FFB020')
  })

  it('uses ember for the glass hot accent', () => {
    expect(paletteFor(GlassMode.Glass).ember).toBe('#FF5A1F')
  })

  it('uses select blue at 62 percent on glass', () => {
    expect(paletteFor(GlassMode.Glass).select).toBe('rgba(47, 91, 255, 0.62)')
  })

  it('uses LCD black for glass recessed displays', () => {
    expect(paletteFor(GlassMode.Glass).lcdBlack).toBe('#04060A')
  })

  it('uses deck graphite for the glass opaque surface', () => {
    expect(paletteFor(GlassMode.Glass).deckGraphite).toBe('#1C1D25')
  })

  it('gives blur its own palette', () => {
    expect(paletteFor(GlassMode.Blur)).not.toBe(paletteFor(GlassMode.Glass))
  })

  it('gives solid its own palette', () => {
    expect(paletteFor(GlassMode.Solid)).not.toBe(paletteFor(GlassMode.Glass))
  })
})
