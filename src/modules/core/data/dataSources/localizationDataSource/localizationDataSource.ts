// Helpers
import { appDataFile } from '../../../helpers/appDataFile/appDataFile'

// DataSources
import { bulgarian } from './bg'
import { english } from './en'

// Types
import { Language } from '../../../domain/types/language/language'
import { LocalizationDict } from '../../../domain/types/localization/localization'

// Third-Party Libs
import { proxy } from 'valtio'


const localizationFileName = 'localization.json'

const languageByValue: Record<Language, true> = {
  [Language.English]: true,
  [Language.Bulgarian]: true,
}

const dictionaryByLanguage: Record<Language, LocalizationDict> = {
  [Language.English]: english.dict,
  [Language.Bulgarian]: bulgarian.dict,
}

export const languages = [english, bulgarian]

function localizationFile() {
  return appDataFile(localizationFileName)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && Object.hasOwn(languageByValue, value)
}

function dictionaryFor(language: Language) {
  return dictionaryByLanguage[language]
}

function languageFromRaw(raw: string) {
  const parsed: unknown = JSON.parse(raw)

  if (!isRecord(parsed) || !isLanguage(parsed.language)) {
    return Language.English
  }

  return parsed.language
}

function readLanguage() {
  try {
    const file = localizationFile()

    if (!file.exists) {
      return Language.English
    }

    return languageFromRaw(file.textSync())
  } catch {
    return Language.English
  }
}

function writeLanguage(language: Language) {
  const file = localizationFile()

  file.create({ overwrite: true })
  file.writeSync(JSON.stringify({ language }))
}

export { dictionaryFor, readLanguage, writeLanguage }

export const localizationState = proxy({
  language: Language.English,
  dict: english.dict,
})
