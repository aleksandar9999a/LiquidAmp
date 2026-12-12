// Services
import { pause, play, playerState, restart, seek, stop } from '../../../domain/services/playerService/playerService'

// Third-Party Libs
import { useSnapshot } from 'valtio'


// One bundled tone has no following track.
const isNextEnabled = false

export function usePlayer() {
  const snap = useSnapshot(playerState)

  function handlePlay() {
    return play().catch(() => {
      return undefined
    })
  }

  function handlePause() {
    pause()
  }

  function handleStop() {
    return stop().catch(() => {
      return undefined
    })
  }

  function handleSeek(position: number) {
    return seek(position).catch(() => {
      return undefined
    })
  }

  function handleRestart() {
    return restart().catch(() => {
      return undefined
    })
  }

  return {
    playbackState: snap.playbackState,
    position: snap.position,
    duration: snap.duration,
    track: snap.track,
    isNextEnabled,
    play: handlePlay,
    pause: handlePause,
    stop: handleStop,
    seek: handleSeek,
    restart: handleRestart,
  }
}
