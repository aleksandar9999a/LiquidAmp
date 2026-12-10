// DataSources
import { paletteFor } from '../paletteDataSource/paletteDataSource'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'
import { Surface } from '../../../domain/types/surface/surface'


const white = 255
const glassFillAlpha = 0.17
const glassBorderAlpha = 0.2
const blurRed = 24
const blurGreen = 24
const blurBlue = 32
const blurFillAlpha = 0.58
const blurNestedAlpha = 0.08
const blurBorderAlpha = 0.1
const solidBorderAlpha = 0.08
const solidNestedFill = '#2A2B35'
const darkColorScheme = 'dark' as const

function rgba(red: number, green: number, blue: number, alpha: number) {
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}

const surfaceByMode: Record<GlassMode, Surface> = {
  [GlassMode.Glass]: {
    fill: rgba(white, white, white, glassFillAlpha),
    nestedFill: rgba(white, white, white, glassFillAlpha),
    border: rgba(white, white, white, glassBorderAlpha),
    colorScheme: darkColorScheme,
  },
  [GlassMode.Blur]: {
    fill: rgba(blurRed, blurGreen, blurBlue, blurFillAlpha),
    nestedFill: rgba(white, white, white, blurNestedAlpha),
    border: rgba(white, white, white, blurBorderAlpha),
    colorScheme: darkColorScheme,
  },
  [GlassMode.Solid]: {
    fill: paletteFor(GlassMode.Solid).deckGraphite,
    nestedFill: solidNestedFill,
    border: rgba(white, white, white, solidBorderAlpha),
    colorScheme: darkColorScheme,
  },
}

export function surfaceFor(mode: GlassMode) {
  return surfaceByMode[mode]
}
