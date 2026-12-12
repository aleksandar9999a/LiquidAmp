// Types
import { Track } from '../../domain/types/track/track'


export function coverSeedOf(track: Track) {
  return track.album ?? track.id
}
