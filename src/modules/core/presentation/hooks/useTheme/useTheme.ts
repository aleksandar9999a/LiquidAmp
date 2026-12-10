// DataSources
import { themeState } from '../../../data/dataSources/themeDataSource/themeDataSource'

// Third-Party Libs
import { useSnapshot } from 'valtio'


export function useTheme() {
  const snap = useSnapshot(themeState)

  return {
    color: snap.palette,
    type: snap.type,
    glassMode: snap.glassMode,
    surface: snap.surface,
  }
}
