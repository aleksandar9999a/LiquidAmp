// DataSources
import { paletteFor } from '../paletteDataSource/paletteDataSource'
import { surfaceFor } from './surfaceDataSource'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'


const blurFill = 'rgba(24, 24, 32, 0.58)'

describe('surfaceDataSource', () => {
  it('fills solid mode with deck graphite', () => {
    expect(surfaceFor(GlassMode.Solid).fill).toBe(paletteFor(GlassMode.Solid).deckGraphite)
  })

  it('fills blur mode with the graphite tint', () => {
    expect(surfaceFor(GlassMode.Blur).fill).toBe(blurFill)
  })

  it('keeps glass mode on the dark scheme', () => {
    expect(surfaceFor(GlassMode.Glass).colorScheme).toBe('dark')
  })
})
