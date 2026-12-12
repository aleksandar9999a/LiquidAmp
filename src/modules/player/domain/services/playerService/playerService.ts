// DataSources
import { playerState } from '../../../data/dataSources/playerDataSource/playerDataSource'

// Types
import { PlaybackState } from '../../types/playbackState/playbackState'

// Third-Party Libs
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio'
import toneSource from '../../../../../../assets/audio/tone.wav'


export { playerState }

const statusIntervalMs = 200
const startPosition = 0

type PlaybackUpdate = {
  currentTime: number
  didJustFinish: boolean
  duration: number
  playing: boolean
  timeControlStatus?: string
}

const audioPlayer = createAudioPlayer(toneSource, {
  updateInterval: statusIntervalMs,
})

function applyStatus(status: PlaybackUpdate) {
  if (status.duration > 0) {
    playerState.duration = status.duration
  }

  if (status.didJustFinish) {
    playerState.playbackState = PlaybackState.Stopped
    seek(startPosition).catch(() => {
      return undefined
    })

    return
  }

  playerState.position = status.currentTime

  if (status.playing) {
    playerState.playbackState = PlaybackState.Playing

    return
  }

  if (playerState.playbackState === PlaybackState.Stopped) {
    return
  }

  if (status.timeControlStatus !== 'paused') {
    return
  }

  playerState.playbackState = PlaybackState.Paused
}

audioPlayer.addListener('playbackStatusUpdate', (status) => {
  applyStatus(status)
})

export async function play() {
  try {
    // Background playback stays off so Expo Go can still open the app.
    await setAudioModeAsync({
      interruptionMode: 'doNotMix',
      playsInSilentMode: true,
    })
  } catch {
    return
  }

  audioPlayer.play()
  playerState.playbackState = PlaybackState.Playing
}

export function pause() {
  if (playerState.playbackState !== PlaybackState.Playing) {
    return
  }

  audioPlayer.pause()
  playerState.playbackState = PlaybackState.Paused
}

export async function stop() {
  playerState.playbackState = PlaybackState.Stopped
  audioPlayer.pause()
  await seek(startPosition)
}

export async function seek(position: number) {
  const duration = playerState.duration
  const next = duration > 0 ? Math.min(duration, Math.max(startPosition, position)) : startPosition

  playerState.position = next
  await audioPlayer.seekTo(next)
}

export async function restart() {
  await seek(startPosition)
}
