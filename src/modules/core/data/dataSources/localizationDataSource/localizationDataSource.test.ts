// DataSources
import { bulgarian } from './bg'
import { english } from './en'
import { clearLocalizationFiles, replaceLocalizationFile } from './localizationFileMock'
import { loadLocalization, localizationState, setLanguage } from './localizationDataSource'

// Types
import { Language } from '../../../domain/types/language/language'


jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('./localizationFileMock')

  return mock.localizationFileModule()
})

describe('localizationDataSource', () => {
  beforeEach(() => {
    clearLocalizationFiles()
    localizationState.language = Language.English
    localizationState.dict = english.dict
  })

  it('stores bulgarian on the localization', () => {
    setLanguage(Language.Bulgarian)

    expect(localizationState.language).toBe(Language.Bulgarian)
    expect(localizationState.dict.play).toBe(bulgarian.dict.play)
  })

  it('loads the language saved on the device', () => {
    setLanguage(Language.Bulgarian)
    localizationState.language = Language.English
    localizationState.dict = english.dict

    loadLocalization()

    expect(localizationState.language).toBe(Language.Bulgarian)
    expect(localizationState.dict.play).toBe(bulgarian.dict.play)
  })

  it('loads english when nothing is stored', () => {
    localizationState.language = Language.Bulgarian
    localizationState.dict = bulgarian.dict

    loadLocalization()

    expect(localizationState.language).toBe(Language.English)
    expect(localizationState.dict.play).toBe(english.dict.play)
  })

  it('loads english when the stored language is unknown', () => {
    setLanguage(Language.Bulgarian)
    replaceLocalizationFile(JSON.stringify({ language: 'fr' }))

    loadLocalization()

    expect(localizationState.language).toBe(Language.English)
    expect(localizationState.dict.play).toBe(english.dict.play)
  })

  it('loads english when the file is not json', () => {
    setLanguage(Language.Bulgarian)
    replaceLocalizationFile('not-json')

    loadLocalization()

    expect(localizationState.language).toBe(Language.English)
    expect(localizationState.dict.play).toBe(english.dict.play)
  })
})
