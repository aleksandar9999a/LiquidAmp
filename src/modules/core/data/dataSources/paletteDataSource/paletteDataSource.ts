// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'
import { Palette } from '../../../domain/types/palette/palette'


const lcdDimAlpha = 0.55
const lcdFaintAlpha = 0.22
const lcdGhostAlpha = 0.08
const lcdGlowAlpha = 0.5
const amberGlowAlpha = 0.5
const selectAlpha = 0.62
const textSecondaryAlpha = 0.62
const textTertiaryAlpha = 0.36
const grooveAlpha = 0.45
const grooveEdgeAlpha = 0.12

const lcdRed = 60
const lcdGreen = 255
const lcdBlue = 107
const amberRed = 255
const amberGreen = 176
const amberBlue = 32
const selectRed = 47
const selectGreen = 91
const selectBlue = 255
const textGray = 235
const textBlue = 245
const black = 0
const white = 255

function rgba(red: number, green: number, blue: number, alpha: number) {
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}

function designPalette(): Palette {
  return {
    lcd: '#3CFF6B',
    lcdDim: rgba(lcdRed, lcdGreen, lcdBlue, lcdDimAlpha),
    lcdFaint: rgba(lcdRed, lcdGreen, lcdBlue, lcdFaintAlpha),
    lcdGhost: rgba(lcdRed, lcdGreen, lcdBlue, lcdGhostAlpha),
    lcdGlow: rgba(lcdRed, lcdGreen, lcdBlue, lcdGlowAlpha),
    amber: '#FFB020',
    amberGlow: rgba(amberRed, amberGreen, amberBlue, amberGlowAlpha),
    ember: '#FF5A1F',
    select: rgba(selectRed, selectGreen, selectBlue, selectAlpha),
    text: '#F5F6FA',
    textSecondary: rgba(textGray, textGray, textBlue, textSecondaryAlpha),
    textTertiary: rgba(textGray, textGray, textBlue, textTertiaryAlpha),
    board: '#09090D',
    lcdBlack: '#04060A',
    deckGraphite: '#1C1D25',
    groove: rgba(black, black, black, grooveAlpha),
    grooveEdge: rgba(white, white, white, grooveEdgeAlpha),
    meterGreen: '#18D84F',
    meterYellow: '#D9EC3A',
    meterOrange: '#FF9A1F',
    meterRed: '#FF3B2F',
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
