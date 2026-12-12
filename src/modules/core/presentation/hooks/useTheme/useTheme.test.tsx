// DataSources
import { clearThemeFiles } from '../../../data/dataSources/themeDataSource/themeFileMock'

// Services
import { setGlassMode } from '../../../domain/services/themeService/themeService'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'

// Third-Party Libs
import { act, renderHook } from '@testing-library/react-native'

// Hooks
import { useTheme } from './useTheme'


const blurFill = 'rgba(24, 24, 32, 0.58)'
const deckGraphite = '#1C1D25'
const lcdGreen = '#3CFF6B'

jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('../../../data/dataSources/themeDataSource/themeFileMock')

  return mock.themeFileModule()
})

describe('useTheme', () => {
  beforeEach(() => {
    clearThemeFiles()
    setGlassMode(GlassMode.Glass)
  })

  it('returns deck graphite and LCD green when the mode is solid', async () => {
    await act(() => {
      setGlassMode(GlassMode.Solid)
    })

    const { result } = await renderHook(() => useTheme())

    expect(result.current.surface.fill).toBe(deckGraphite)
    expect(result.current.color.lcd).toBe(lcdGreen)
  })

  it('changes the surface when the mode changes from glass to blur', async () => {
    await act(() => {
      setGlassMode(GlassMode.Glass)
    })

    const { result } = await renderHook(() => useTheme())

    await act(() => {
      setGlassMode(GlassMode.Blur)
    })

    expect(result.current.glassMode).toBe(GlassMode.Blur)
    expect(result.current.surface.fill).toBe(blurFill)
  })

  it('applies solid when the hook sets the glass mode', async () => {
    const { result } = await renderHook(() => useTheme())

    await act(() => {
      result.current.setGlassMode(GlassMode.Solid)
    })

    expect(result.current.surface.fill).toBe(deckGraphite)
  })
})
