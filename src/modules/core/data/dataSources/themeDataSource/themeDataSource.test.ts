// DataSources
import { clearThemeFiles, replaceThemeFile } from './themeFileMock'
import { readGlassMode, writeGlassMode } from './themeDataSource'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'


jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('./themeFileMock')

  return mock.themeFileModule()
})

describe('themeDataSource', () => {
  beforeEach(() => {
    clearThemeFiles()
  })

  it('reads glass when nothing is stored', () => {
    expect(readGlassMode()).toBe(GlassMode.Glass)
  })

  it('reads the mode written on the device', () => {
    writeGlassMode(GlassMode.Solid)

    expect(readGlassMode()).toBe(GlassMode.Solid)
  })

  it('reads glass when the stored mode is unknown', () => {
    writeGlassMode(GlassMode.Blur)
    replaceThemeFile(JSON.stringify({ glassMode: 'sepia' }))

    expect(readGlassMode()).toBe(GlassMode.Glass)
  })

  it('reads glass when the file is not json', () => {
    writeGlassMode(GlassMode.Blur)
    replaceThemeFile('not-json')

    expect(readGlassMode()).toBe(GlassMode.Glass)
  })
})
