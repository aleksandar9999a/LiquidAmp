// DataSources
import { bundledQueueId, bundledQueueTitle, bundledTracks, playerState } from '../../../data/dataSources/playerDataSource/playerDataSource'

// Types
import { PlaybackState } from '../../types/playbackState/playbackState'
import { TrackStep } from '../../types/trackStep/trackStep'


type PlaybackUpdate = {
  currentTime: number
  didJustFinish: boolean
  duration: number
  isLoaded?: boolean
  playing: boolean
  timeControlStatus?: string
}

type ForegroundMode = {
  interruptionMode: string
  playsInSilentMode: boolean
}

type PlayerListener = (status: PlaybackUpdate) => void

const fullVolume = 1

const calls = {
  audioModes: [] as ForegroundMode[],
  createdSources: [] as unknown[],
  pauseCount: 0,
  playCount: 0,
  removeCount: 0,
  replacedSources: [] as unknown[],
  seekPositions: [] as number[],
  volume: fullVolume,
}

const probeDurationByUri = new Map<string, number>()

let hasMainPlayer = false
let statusListener: PlayerListener = () => undefined

function uriOf(source: unknown) {
  if (!source || typeof source !== 'object' || !('uri' in source)) {
    return ''
  }

  const uri = source.uri

  if (typeof uri !== 'string') {
    return ''
  }

  return uri
}

export function expoAudioModule() {
  return {
    createAudioPlayer: (source?: unknown) => {
      calls.createdSources.push(source)
      const uri = uriOf(source)
      const isMainPlayer = !hasMainPlayer
      let listener: PlayerListener = () => undefined

      hasMainPlayer = true

      const player = {
        addListener: (_event: string, next: PlayerListener) => {
          listener = next

          if (isMainPlayer) {
            statusListener = next
          }

          return { remove: () => undefined }
        },
        pause: () => {
          calls.pauseCount += 1
        },
        play: () => {
          calls.playCount += 1
        },
        remove: () => {
          calls.removeCount += 1
        },
        replace: (nextSource: unknown) => {
          calls.replacedSources.push(nextSource)
        },
        seekTo: async (position: number) => {
          calls.seekPositions.push(position)
        },
        set volume(volume: number) {
          calls.volume = volume
        },
      }

      const seconds = probeDurationByUri.get(uri)

      // eslint-disable-next-line no-restricted-syntax -- A missing probe is different from a duration of 0.
      if (seconds !== undefined) {
        setTimeout(() => {
          listener({
            currentTime: 0,
            didJustFinish: false,
            duration: seconds,
            isLoaded: true,
            playing: false,
          })
        }, 0)
      }

      return player
    },
    setAudioModeAsync: async (mode: ForegroundMode) => {
      calls.audioModes.push(mode)
    },
  }
}

export function emitPlaybackStatus(update: PlaybackUpdate) {
  statusListener(update)
}

export function setProbeDuration(uri: string, seconds: number) {
  probeDurationByUri.set(uri, seconds)
}

export function playerCalls() {
  return calls
}

export function resetPlayback() {
  calls.audioModes = []
  calls.createdSources = []
  calls.pauseCount = 0
  calls.playCount = 0
  calls.removeCount = 0
  calls.replacedSources = []
  calls.seekPositions = []
  calls.volume = fullVolume
  probeDurationByUri.clear()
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
