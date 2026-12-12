// DataSources
import { paletteFor } from '../../../data/dataSources/paletteDataSource/paletteDataSource'
import { clearThemeFiles, replaceThemeFile } from '../../../data/dataSources/themeDataSource/themeFileMock'

// Services
import { loadTheme, setGlassMode, themeState } from './themeService'

// Types
import { GlassMode } from '../../types/glassMode/glassMode'


jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('../../../data/dataSources/themeDataSource/themeFileMock')

  return mock.themeFileModule()
})

describe('themeService', () => {
  beforeEach(() => {
    clearThemeFiles()
    setGlassMode(GlassMode.Glass)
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
    setGlassMode(GlassMode.Blur)
    clearThemeFiles()
    themeState.glassMode = GlassMode.Blur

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
