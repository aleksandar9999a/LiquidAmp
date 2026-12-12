// DataSources
import { playerState } from '../../../data/dataSources/playerDataSource/playerDataSource'

// Types
import { PlaybackState } from '../../types/playbackState/playbackState'


type PlaybackUpdate = {
  currentTime: number
  didJustFinish: boolean
  duration: number
  playing: boolean
  timeControlStatus?: string
}

type ForegroundMode = {
  interruptionMode: string
  playsInSilentMode: boolean
}

const calls = {
  audioModes: [] as ForegroundMode[],
  pauseCount: 0,
  playCount: 0,
  seekPositions: [] as number[],
}

let statusListener: (status: PlaybackUpdate) => void = () => undefined

export function expoAudioModule() {
  return {
    createAudioPlayer: () => {
      return {
        addListener: (_event: string, listener: (status: PlaybackUpdate) => void) => {
          statusListener = listener

          return { remove: () => undefined }
        },
        pause: () => {
          calls.pauseCount += 1
        },
        play: () => {
          calls.playCount += 1
        },
        seekTo: async (position: number) => {
          calls.seekPositions.push(position)
        },
      }
    },
    setAudioModeAsync: async (mode: ForegroundMode) => {
      calls.audioModes.push(mode)
    },
  }
}

export function emitPlaybackStatus(update: PlaybackUpdate) {
  statusListener(update)
}

export function playerCalls() {
  return calls
}

export function resetPlayback() {
  calls.audioModes = []
  calls.pauseCount = 0
  calls.playCount = 0
  calls.seekPositions = []
  playerState.playbackState = PlaybackState.Stopped
  playerState.position = 0
  playerState.duration = 0
}
