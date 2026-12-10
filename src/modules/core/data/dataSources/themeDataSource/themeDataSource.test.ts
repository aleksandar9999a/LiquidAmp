// DataSources
import { paletteFor } from '../paletteDataSource/paletteDataSource'
import { surfaceFor } from '../surfaceDataSource/surfaceDataSource'
import { typeRolesFor } from '../typeRolesDataSource/typeRolesDataSource'
import { clearThemeFiles, replaceThemeFile } from './themeFileMock'
import { loadTheme, setGlassMode, themeState } from './themeDataSource'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'


jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('./themeFileMock')

  return mock.themeFileModule()
})

describe('themeDataSource', () => {
  beforeEach(() => {
    clearThemeFiles()
    themeState.glassMode = GlassMode.Glass
    themeState.palette = paletteFor(GlassMode.Glass)
    themeState.surface = surfaceFor(GlassMode.Glass)
    themeState.type = typeRolesFor(GlassMode.Glass)
  })

  it('stores solid on the theme', () => {
    setGlassMode(GlassMode.Solid)

    expect(themeState.glassMode).toBe(GlassMode.Solid)
  })

  it('selects the palette for the active mode', () => {
    const solidPalette = paletteFor(GlassMode.Solid)
    const lcd = solidPalette.lcd

    solidPalette.lcd = '#112233'

    try {
      setGlassMode(GlassMode.Solid)

      expect(themeState.palette.lcd).toBe('#112233')
    } finally {
      solidPalette.lcd = lcd
    }
  })

  it('loads the mode saved on the device', () => {
    setGlassMode(GlassMode.Solid)
    themeState.glassMode = GlassMode.Glass
    themeState.palette = paletteFor(GlassMode.Glass)

    loadTheme()

    expect(themeState.glassMode).toBe(GlassMode.Solid)
  })

  it('loads the palette saved with the mode', () => {
    const solidPalette = paletteFor(GlassMode.Solid)
    const lcd = solidPalette.lcd

    solidPalette.lcd = '#112233'

    try {
      setGlassMode(GlassMode.Solid)
      themeState.glassMode = GlassMode.Glass
      themeState.palette = paletteFor(GlassMode.Glass)

      loadTheme()

      expect(themeState.palette.lcd).toBe('#112233')
    } finally {
      solidPalette.lcd = lcd
    }
  })

  it('loads glass when nothing is stored', () => {
    themeState.glassMode = GlassMode.Blur
    themeState.palette = paletteFor(GlassMode.Blur)

    loadTheme()

    expect(themeState.glassMode).toBe(GlassMode.Glass)
  })

  it('loads glass when the stored mode is unknown', () => {
    setGlassMode(GlassMode.Blur)
    replaceThemeFile(JSON.stringify({ glassMode: 'sepia' }))

    loadTheme()

    expect(themeState.glassMode).toBe(GlassMode.Glass)
  })

  it('loads glass when the file is not json', () => {
    setGlassMode(GlassMode.Blur)
    replaceThemeFile('not-json')

    loadTheme()

    expect(themeState.glassMode).toBe(GlassMode.Glass)
  })
})
