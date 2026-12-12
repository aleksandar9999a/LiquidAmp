// DataSources
import { bundledQueueId, bundledQueueTitle, bundledTracks, playerState } from '../../../data/dataSources/playerDataSource/playerDataSource'

// Types
import { PlaybackState } from '../../types/playbackState/playbackState'
import { TrackStep } from '../../types/trackStep/trackStep'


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

const fullVolume = 1

const calls = {
  audioModes: [] as ForegroundMode[],
  pauseCount: 0,
  playCount: 0,
  replacedSources: [] as unknown[],
  seekPositions: [] as number[],
  volume: fullVolume,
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
        replace: (source: unknown) => {
          calls.replacedSources.push(source)
        },
        seekTo: async (position: number) => {
          calls.seekPositions.push(position)
        },
        set volume(volume: number) {
          calls.volume = volume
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
  calls.replacedSources = []
  calls.seekPositions = []
  calls.volume = fullVolume
  playerState.playbackState = PlaybackState.Stopped
  playerState.position = 0
  playerState.duration = bundledTracks[0].duration
  playerState.track = bundledTracks[0]
  playerState.sourceQueue = [...bundledTracks]
  playerState.queue = [...bundledTracks]
  playerState.queueIndex = 0
  playerState.trackStep = TrackStep.Jump
  playerState.isLoadingTrack = false
  playerState.queueTitle = bundledQueueTitle
  playerState.queueSourceId = bundledQueueId
  playerState.volume = fullVolume
  playerState.isShuffleOn = false
  playerState.isRepeatOn = false
  playerState.bookmarks = []
}
