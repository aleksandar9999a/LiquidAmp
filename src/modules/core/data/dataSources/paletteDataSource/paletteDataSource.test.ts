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

  it('dims unlit LCD segments to 8 percent green', () => {
    expect(paletteFor(GlassMode.Glass).lcdGhost).toBe('rgba(60, 255, 107, 0.08)')
  })

  it('glows LCD text at half green', () => {
    expect(paletteFor(GlassMode.Glass).lcdGlow).toBe('rgba(60, 255, 107, 0.5)')
  })

  it('glows amber accents at half amber', () => {
    expect(paletteFor(GlassMode.Glass).amberGlow).toBe('rgba(255, 176, 32, 0.5)')
  })

  it('recesses grooves in 45 percent black', () => {
    expect(paletteFor(GlassMode.Glass).groove).toBe('rgba(0, 0, 0, 0.45)')
  })

  it('runs the volume meter from green to red', () => {
    const palette = paletteFor(GlassMode.Glass)

    expect([palette.meterGreen, palette.meterYellow, palette.meterOrange, palette.meterRed]).toEqual([
      '#18D84F',
      '#D9EC3A',
      '#FF9A1F',
      '#FF3B2F',
    ])
  })

  it('gives blur its own palette', () => {
    expect(paletteFor(GlassMode.Blur)).not.toBe(paletteFor(GlassMode.Glass))
  })

  it('gives solid its own palette', () => {
    expect(paletteFor(GlassMode.Solid)).not.toBe(paletteFor(GlassMode.Glass))
  })
})
