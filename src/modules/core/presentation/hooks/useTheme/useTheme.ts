// Services
import { setGlassMode, themeState } from '../../../domain/services/themeService/themeService'

// Third-Party Libs
import { useSnapshot } from 'valtio'


export function useTheme() {
  const snap = useSnapshot(themeState)

  return {
    color: snap.palette,
    type: snap.type,
    glassMode: snap.glassMode,
    surface: snap.surface,
    setGlassMode,
  }
}
