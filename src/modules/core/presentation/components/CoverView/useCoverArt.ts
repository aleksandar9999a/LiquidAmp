// Services
import { coverArtFor } from '../../../domain/services/themeService/themeService'


export function useCoverArt(seed: string) {
  return coverArtFor(seed)
}
