// DataSources
import { playerState } from '../../../data/dataSources/playerDataSource/playerDataSource'

// Types
import { PlaybackState } from '../../types/playbackState/playbackState'
import { TrackStep } from '../../types/trackStep/trackStep'


type PlaybackUpdate = {
  currentTime: number
  didJustFinish: boolean
  duration: number
  isBuffering?: boolean
  isLoaded?: boolean
  playing: boolean
  timeControlStatus?: string
}

type AudioModeCall = {
  interruptionMode: string
  playsInSilentMode: boolean
  shouldPlayInBackground?: boolean
}

type LockScreenMetadata = {
  title?: string
  artist?: string
  albumTitle?: string
  artworkUrl?: string
}

type LockScreenOptions = {
  showNextTrack?: boolean
  showPreviousTrack?: boolean
}

type LockScreenCall = {
  active: boolean
  metadata?: LockScreenMetadata
  options?: LockScreenOptions
}

type InsertedTrack = {
  source: unknown
  index: number
}

type TrackChange = {
  previousIndex: number
  currentIndex: number
}

type PlayerListener = (status: PlaybackUpdate) => void
type TrackListener = (event: TrackChange) => void

const fullVolume = 1

const calls = {
  added: [] as unknown[],
  audioModes: [] as AudioModeCall[],
  clearCount: 0,
  clearLockScreenCount: 0,
  createdSources: [] as unknown[],
  inserted: [] as InsertedTrack[],
  lockScreens: [] as LockScreenCall[],
  loop: 'none',
  metadataUpdates: [] as LockScreenMetadata[],
  nextCount: 0,
  pauseCount: 0,
  playCount: 0,
  previousCount: 0,
  removeCount: 0,
  removed: [] as number[],
  seekPositions: [] as number[],
  skipped: [] as number[],
  volume: fullVolume,
}

const probeDurationByUri = new Map<string, number>()

let playlistStatusListener: PlayerListener = () => undefined
let trackChangedListener: TrackListener = () => undefined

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

function isMetadata(value: unknown): value is LockScreenMetadata {
  return Boolean(value) && typeof value === 'object'
}

function isOptions(value: unknown): value is LockScreenOptions {
  return Boolean(value) && typeof value === 'object'
}

export function expoAudioModule() {
  return {
    createAudioPlayer: (source?: unknown) => {
      calls.createdSources.push(source)
      const uri = uriOf(source)
      let listener: PlayerListener = () => undefined

      const player = {
        addListener: (_event: string, next: PlayerListener) => {
          listener = next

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
        replace: (_nextSource: unknown) => undefined,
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
    createAudioPlaylist: () => {
      return {
        add: (source: unknown) => {
          calls.added.push(source)
        },
        addListener: (event: string, listener: PlayerListener | TrackListener) => {
          if (event === 'playlistStatusUpdate') {
            playlistStatusListener = listener as PlayerListener
          }

          if (event === 'trackChanged') {
            trackChangedListener = listener as TrackListener
          }

          return { remove: () => undefined }
        },
        clear: () => {
          calls.clearCount += 1
        },
        clearLockScreenControls: () => {
          calls.clearLockScreenCount += 1
        },
        insert: (source: unknown, index: number) => {
          calls.inserted.push({ source, index })
        },
        next: () => {
          calls.nextCount += 1
        },
        pause: () => {
          calls.pauseCount += 1
        },
        play: () => {
          calls.playCount += 1
        },
        previous: () => {
          calls.previousCount += 1
        },
        remove: (index: number) => {
          calls.removed.push(index)
        },
        seekTo: async (position: number) => {
          calls.seekPositions.push(position)
        },
        setActiveForLockScreen: (active: boolean, metadata?: unknown, options?: unknown) => {
          const call: LockScreenCall = { active }

          if (isMetadata(metadata)) {
            call.metadata = metadata
          }

          if (isOptions(options)) {
            call.options = options
          }

          calls.lockScreens.push(call)
        },
        set loop(loop: string) {
          calls.loop = loop
        },
        set volume(volume: number) {
          calls.volume = volume
        },
        skipTo: (index: number) => {
          calls.skipped.push(index)
        },
        updateLockScreenMetadata: (metadata: unknown) => {
          if (isMetadata(metadata)) {
            calls.metadataUpdates.push(metadata)
          }
        },
      }
    },
    setAudioModeAsync: async (mode: AudioModeCall) => {
      calls.audioModes.push(mode)
    },
  }
}

export function emitPlaybackStatus(update: PlaybackUpdate) {
  playlistStatusListener(update)
}

export function emitPlaylistStatus(update: PlaybackUpdate) {
  playlistStatusListener(update)
}

export function emitTrackChanged(previousIndex: number, currentIndex: number) {
  trackChangedListener({ previousIndex, currentIndex })
}

export function setProbeDuration(uri: string, seconds: number) {
  probeDurationByUri.set(uri, seconds)
}

export function playerCalls() {
  return calls
}

export function resetPlayback() {
  calls.added = []
  calls.audioModes = []
  calls.clearCount = 0
  calls.clearLockScreenCount = 0
  calls.createdSources = []
  calls.inserted = []
  calls.lockScreens = []
  calls.loop = 'none'
  calls.metadataUpdates = []
  calls.nextCount = 0
  calls.pauseCount = 0
  calls.playCount = 0
  calls.previousCount = 0
  calls.removeCount = 0
  calls.removed = []
  calls.seekPositions = []
  calls.skipped = []
  calls.volume = fullVolume
  probeDurationByUri.clear()
  playerState.playbackState = PlaybackState.Stopped
  playerState.position = 0
  playerState.duration = 0
  playerState.track = undefined
  playerState.sourceQueue = []
  playerState.queue = []
  playerState.queueIndex = 0
  playerState.trackStep = TrackStep.Jump
  playerState.isLoadingTrack = false
  playerState.queueTitle = ''
  playerState.queueSourceId = ''
  playerState.volume = fullVolume
  playerState.isShuffleOn = false
  playerState.isRepeatOn = false
  playerState.isLockScreenActive = false
  playerState.bookmarks = []
}
