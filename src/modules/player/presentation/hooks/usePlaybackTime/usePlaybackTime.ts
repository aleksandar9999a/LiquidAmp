// Services
import { playerState } from '../../../domain/services/playerService/playerService'

// Third-Party Libs
import { useSnapshot } from 'valtio'


export function usePlaybackTime() {
  const snap = useSnapshot(playerState)

  return { position: snap.position, duration: snap.duration }
}
