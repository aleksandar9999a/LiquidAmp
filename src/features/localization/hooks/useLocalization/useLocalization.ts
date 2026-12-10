// DataSources
import { localizationState } from '../../dataSources/localizationDataSource/localizationDataSource'

// Third-Party Libs
import { useSnapshot } from 'valtio'


export function useLocalization() {
  const snap = useSnapshot(localizationState)

  return {
    language: snap.language,
    dict: snap.dict,
  }
}
