import { useSnapshot } from 'valtio'

import { themeState } from '../../dataSources/themeDataSource/themeDataSource'


export function useTheme() {
  const snap = useSnapshot(themeState)

  return {
    color: snap.palette,
    type: snap.type,
    glassMode: snap.glassMode,
    surface: snap.surface,
  }
}
