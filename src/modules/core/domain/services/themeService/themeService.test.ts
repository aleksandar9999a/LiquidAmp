// DataSources
import { coverArts } from '../../../data/dataSources/coverArtDataSource/coverArtDataSource'
import { paletteFor } from '../../../data/dataSources/paletteDataSource/paletteDataSource'
import { clearThemeFiles, replaceThemeFile } from '../../../data/dataSources/themeDataSource/themeFileMock'

// Services
import { coverArtFor, loadTheme, setGlassMode, themeState, wallFor } from './themeService'

// Types
import { GlassMode } from '../../types/glassMode/glassMode'
import { WallName } from '../../types/wallName/wallName'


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

  it('gives a track the same cover every time', () => {
    expect(coverArtFor('midnight-drive')).toBe(coverArtFor('midnight-drive'))
  })

  it('picks the cover from the shipped set', () => {
    expect(coverArts).toContain(coverArtFor('signal-fade'))
  })

  it('spreads the demo albums over at least seven covers', () => {
    const seeds = ['Harbor Lights', 'Ultraviolet', 'Low Orbit', 'Tape Hiss', 'Neon Bloom', 'Velvet Rooms', 'Dial Tone', 'Overdrive', 'Polar Night']
    const covers = new Set(seeds.map(coverArtFor))

    expect(covers.size).toBeGreaterThanOrEqual(7)
  })

  it('returns the wall for a screen', () => {
    expect(wallFor(WallName.Playlists).base).toBe('#09080F')
  })
})
