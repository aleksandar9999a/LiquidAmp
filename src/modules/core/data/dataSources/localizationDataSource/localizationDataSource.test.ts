// DataSources
import { clearLocalizationFiles, replaceLocalizationFile } from './localizationFileMock'
import { readLanguage, writeLanguage } from './localizationDataSource'

// Types
import { Language } from '../../../domain/types/language/language'


jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('./localizationFileMock')

  return mock.localizationFileModule()
})

describe('localizationDataSource', () => {
  beforeEach(() => {
    clearLocalizationFiles()
  })

  it('reads english when nothing is stored', () => {
    expect(readLanguage()).toBe(Language.English)
  })

  it('reads the language written on the device', () => {
    writeLanguage(Language.Bulgarian)

    expect(readLanguage()).toBe(Language.Bulgarian)
  })

  it('reads english when the stored language is unknown', () => {
    writeLanguage(Language.Bulgarian)
    replaceLocalizationFile(JSON.stringify({ language: 'fr' }))

    expect(readLanguage()).toBe(Language.English)
  })

  it('reads english when the file is not json', () => {
    writeLanguage(Language.Bulgarian)
    replaceLocalizationFile('not-json')

    expect(readLanguage()).toBe(Language.English)
  })
})
