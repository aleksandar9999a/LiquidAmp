// DataSources
import { paletteFor } from '../../../data/dataSources/paletteDataSource/paletteDataSource'
import { surfaceFor } from '../../../data/dataSources/surfaceDataSource/surfaceDataSource'
import { readGlassMode, themeState, writeGlassMode } from '../../../data/dataSources/themeDataSource/themeDataSource'
import { typeRolesFor } from '../../../data/dataSources/typeRolesDataSource/typeRolesDataSource'

// Types
import { GlassMode } from '../../types/glassMode/glassMode'


export { themeState }

function applyGlassMode(glassMode: GlassMode) {
  themeState.glassMode = glassMode
  themeState.palette = paletteFor(glassMode)
  themeState.surface = surfaceFor(glassMode)
  themeState.type = typeRolesFor(glassMode)
}

export function setGlassMode(glassMode: GlassMode) {
  writeGlassMode(glassMode)
  applyGlassMode(glassMode)
}

export function loadTheme() {
  applyGlassMode(readGlassMode())
}
