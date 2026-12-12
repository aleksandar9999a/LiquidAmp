// DataSources
import { bulgarian } from '../../../data/dataSources/localizationDataSource/bg'
import { english } from '../../../data/dataSources/localizationDataSource/en'
import { clearLocalizationFiles, replaceLocalizationFile } from '../../../data/dataSources/localizationDataSource/localizationFileMock'

// Services
import { loadLocalization, localizationState, setLanguage } from './localizationService'

// Types
import { Language } from '../../types/language/language'


jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('../../../data/dataSources/localizationDataSource/localizationFileMock')

  return mock.localizationFileModule()
})

describe('localizationService', () => {
  beforeEach(() => {
    clearLocalizationFiles()
    setLanguage(Language.English)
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
    setLanguage(Language.Bulgarian)
    clearLocalizationFiles()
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
