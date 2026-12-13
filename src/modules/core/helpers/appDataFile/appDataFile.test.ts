// Helpers
import { appDataFile } from './appDataFile'

// DataSources
import { clearAppDataFiles, seedAppDataFile } from './appDataFileMock'

// Third-Party Libs
import { Directory, File, Paths } from 'expo-file-system'


const themeFileName = 'theme.json'
const hiddenFolder = 'document/.liquidamp'
const legacyTheme = '{"glassMode":"solid"}'
const hiddenTheme = '{"glassMode":"blur"}'

jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('./appDataFileMock')

  return mock.appDataFileModule()
})

describe('appDataFile', () => {
  beforeEach(() => {
    clearAppDataFiles()
  })

  it('creates the hidden folder when it is missing', () => {
    appDataFile(themeFileName)

    expect(new Directory(Paths.document, '.liquidamp').exists).toBe(true)
  })

  it('returns a file inside the hidden folder', () => {
    const file = appDataFile(themeFileName)

    expect(file.uri).toBe(`${hiddenFolder}/${themeFileName}`)
  })

  it('moves an old file from the documents root into the hidden folder', () => {
    seedAppDataFile(`document/${themeFileName}`, legacyTheme)

    const file = appDataFile(themeFileName)

    expect(file.textSync()).toBe(legacyTheme)
    expect(new File(Paths.document, themeFileName).exists).toBe(false)
  })

  it('keeps the hidden file when both exist', () => {
    seedAppDataFile(`document/${themeFileName}`, legacyTheme)
    seedAppDataFile(`${hiddenFolder}/${themeFileName}`, hiddenTheme)

    const file = appDataFile(themeFileName)

    expect(file.textSync()).toBe(hiddenTheme)
    expect(new File(Paths.document, themeFileName).exists).toBe(true)
  })
})
