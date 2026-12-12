// DataSources
import { dictionaryFor, languages, localizationState, readLanguage, writeLanguage } from '../../../data/dataSources/localizationDataSource/localizationDataSource'

// Types
import { Language } from '../../types/language/language'


export { languages, localizationState }

function applyLanguage(language: Language) {
  localizationState.language = language
  localizationState.dict = dictionaryFor(language)
}

export function setLanguage(language: Language) {
  writeLanguage(language)
  applyLanguage(language)
}

export function loadLocalization() {
  applyLanguage(readLanguage())
}
