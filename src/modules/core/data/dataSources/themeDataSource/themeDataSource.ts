// Helpers
import { appDataFile } from '../../../helpers/appDataFile/appDataFile'

// DataSources
import { paletteFor } from '../paletteDataSource/paletteDataSource'
import { surfaceFor } from '../surfaceDataSource/surfaceDataSource'
import { typeRolesFor } from '../typeRolesDataSource/typeRolesDataSource'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'

// Third-Party Libs
import { proxy } from 'valtio'


const themeFileName = 'theme.json'

const modeByValue: Record<GlassMode, true> = {
  [GlassMode.Glass]: true,
  [GlassMode.Blur]: true,
  [GlassMode.Solid]: true,
}

function themeFile() {
  return appDataFile(themeFileName)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isGlassMode(value: unknown): value is GlassMode {
  return typeof value === 'string' && Object.hasOwn(modeByValue, value)
}

function glassModeFromRaw(raw: string) {
  const parsed: unknown = JSON.parse(raw)

  if (!isRecord(parsed) || !isGlassMode(parsed.glassMode)) {
    return GlassMode.Glass
  }

  return parsed.glassMode
}

function readGlassMode() {
  try {
    const file = themeFile()

    if (!file.exists) {
      return GlassMode.Glass
    }

    return glassModeFromRaw(file.textSync())
  } catch {
    return GlassMode.Glass
  }
}

function writeGlassMode(glassMode: GlassMode) {
  const file = themeFile()

  file.create({ overwrite: true })
  file.writeSync(JSON.stringify({ glassMode }))
}

export { readGlassMode, writeGlassMode }

export const themeState = proxy({
  glassMode: GlassMode.Glass,
  palette: paletteFor(GlassMode.Glass),
  surface: surfaceFor(GlassMode.Glass),
  type: typeRolesFor(GlassMode.Glass),
})
