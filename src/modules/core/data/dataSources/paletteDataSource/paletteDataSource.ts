// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'
import { Palette } from '../../../domain/types/palette/palette'


const lcdDimAlpha = 0.55
const lcdFaintAlpha = 0.22
const selectAlpha = 0.62
const textSecondaryAlpha = 0.62
const textTertiaryAlpha = 0.36

const lcdRed = 60
const lcdGreen = 255
const lcdBlue = 107
const selectRed = 47
const selectGreen = 91
const selectBlue = 255
const textGray = 235
const textBlue = 245

function rgba(red: number, green: number, blue: number, alpha: number) {
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}

function designPalette(): Palette {
  return {
    lcd: '#3CFF6B',
    lcdDim: rgba(lcdRed, lcdGreen, lcdBlue, lcdDimAlpha),
    lcdFaint: rgba(lcdRed, lcdGreen, lcdBlue, lcdFaintAlpha),
    amber: '#FFB020',
    ember: '#FF5A1F',
    select: rgba(selectRed, selectGreen, selectBlue, selectAlpha),
    text: '#F5F6FA',
    textSecondary: rgba(textGray, textGray, textBlue, textSecondaryAlpha),
    textTertiary: rgba(textGray, textGray, textBlue, textTertiaryAlpha),
    board: '#09090D',
    lcdBlack: '#04060A',
    deckGraphite: '#1C1D25',
  }
}

const paletteByMode: Record<GlassMode, Palette> = {
  [GlassMode.Glass]: designPalette(),
  [GlassMode.Blur]: designPalette(),
  [GlassMode.Solid]: designPalette(),
}

export function paletteFor(mode: GlassMode) {
  return paletteByMode[mode]
}
