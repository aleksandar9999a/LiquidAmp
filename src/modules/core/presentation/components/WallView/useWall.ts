// Services
import { wallFor } from '../../../domain/services/themeService/themeService'

// Types
import { WallName } from '../../../domain/types/wallName/wallName'


export function useWall(name: WallName) {
  return wallFor(name)
}
