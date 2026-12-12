// Services
import { languages, localizationState, setLanguage } from '../../../domain/services/localizationService/localizationService'

// Third-Party Libs
import { useSnapshot } from 'valtio'


export function useLocalization() {
  const snap = useSnapshot(localizationState)

  return {
    language: snap.language,
    dict: snap.dict,
    languages,
    setLanguage,
  }
}
