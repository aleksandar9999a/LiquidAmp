// DataSources
import { coverArts } from '../../../data/dataSources/coverArtDataSource/coverArtDataSource'
import { motionCurve, fullMotion } from '../../../data/dataSources/motionDataSource/motionDataSource'
import { paletteFor } from '../../../data/dataSources/paletteDataSource/paletteDataSource'
import { surfaceFor } from '../../../data/dataSources/surfaceDataSource/surfaceDataSource'
import { readGlassMode, themeState, writeGlassMode } from '../../../data/dataSources/themeDataSource/themeDataSource'
import { typeRolesFor } from '../../../data/dataSources/typeRolesDataSource/typeRolesDataSource'
import { wallFor } from '../../../data/dataSources/wallDataSource/wallDataSource'

// Types
import { GlassMode } from '../../types/glassMode/glassMode'


export { motionCurve, fullMotion, themeState, wallFor }

const fnvOffset = 0x811c9dc5
const fnvPrime = 0x01000193

function applyGlassMode(glassMode: GlassMode) {
  themeState.glassMode = glassMode
  themeState.palette = paletteFor(glassMode)
  themeState.surface = surfaceFor(glassMode)
  themeState.type = typeRolesFor(glassMode)
}

// FNV-1a spreads short album titles over the covers better than a plain rolling hash.
function seedIndex(seed: string, count: number) {
  let hash = fnvOffset

  for (let index = 0; index < seed.length; index += 1) {
    hash = Math.imul(hash ^ seed.charCodeAt(index), fnvPrime) >>> 0
  }

  return hash % count
}

export function setGlassMode(glassMode: GlassMode) {
  writeGlassMode(glassMode)
  applyGlassMode(glassMode)
}

export function loadTheme() {
  applyGlassMode(readGlassMode())
}

export function coverArtFor(seed: string) {
  return coverArts[seedIndex(seed, coverArts.length)]
}
