// React
import { forwardRef, useImperativeHandle, useLayoutEffect } from 'react'

// DataSources
import { playerState } from '../../../data/dataSources/playerDataSource/playerDataSource'

// Types
import { PlaybackState } from '../../types/playbackState/playbackState'
import { TrackStep } from '../../types/trackStep/trackStep'


type AudioModeCall = {
  ios?: {
    category?: string
  }
}

type LockMetadata = {
  album?: string
  artist?: string
  artwork?: { uri: string }
  duration?: number
  elapsedTime?: number
  state?: string
  title?: string
}

type LockScreenCall = {
  active: boolean
  controls: string[]
  metadata?: LockMetadata
}

type AudioViewProps = {
  onEnded?: () => void
  onError?: (error: Error) => void
  onLoad?: () => void
  onPause?: () => void
  onPlaying?: () => void
  onPositionChange?: (seconds: number) => void
  onWaiting?: () => void
  source?: string
}

type RemoteCallback = (event?: { value: number }) => void

type InterruptionListener = (event: { shouldResume: boolean, type: string }) => void

const fullVolume = 1

const calls = {
  audioFocus: [] as string[],
  audioModes: [] as AudioModeCall[],
  clearLockScreenCount: 0,
  controls: [] as string[],
  lockScreens: [] as LockScreenCall[],
  metadataUpdates: [] as LockMetadata[],
  pauseCount: 0,
  playCount: 0,
  seekPositions: [] as number[],
  sources: [] as string[],
  volume: fullVolume,
}

let gainLevel = fullVolume
let bandFill = 0
let notificationVisible = false
let interruptionListener: InterruptionListener | undefined

const remote: {
  next?: RemoteCallback
  pause?: RemoteCallback
  play?: RemoteCallback
  previous?: RemoteCallback
  seek?: RemoteCallback
} = {}

class MockNode {
  connect() {
    return this
  }

  disconnect() {
    return undefined
  }
}

class MockGain extends MockNode {
  gain = {
    get value() {
      return gainLevel
    },
    set value(next: number) {
      gainLevel = next
      calls.volume = next
    },
  }
}

class MockAnalyser extends MockNode {
  fftSize = 2048

  smoothingTimeConstant = 0.8

  get frequencyBinCount() {
    return this.fftSize / 2
  }

  getByteFrequencyData(target: Uint8Array) {
    target.fill(bandFill)
  }
}

class MockAudioContext {
  destination = {}

  sampleRate = 48000

  createAnalyser() {
    return new MockAnalyser()
  }

  createGain() {
    return new MockGain()
  }

  createMediaElementSource(_handle: unknown) {
    return new MockNode()
  }

  resume() {
    return Promise.resolve(undefined)
  }

  suspend() {
    return Promise.resolve(undefined)
  }
}

const Audio = forwardRef<
  { pause: () => void, play: () => void, seekToTime: (seconds: number) => void, setMuted: (muted: boolean) => void, setPlaybackRate: (rate: number) => void, setVolume: (volume: number) => void },
  AudioViewProps
>(function Audio(props, ref) {
  const onLoad = props.onLoad
  const onPause = props.onPause
  const source = props.source

  useImperativeHandle(ref, () => {
    return {
      pause() {
        calls.pauseCount += 1

        if (onPause) {
          onPause()
        }
      },
      play() {
        calls.playCount += 1
      },
      seekToTime(seconds: number) {
        calls.seekPositions.push(seconds)
      },
      setMuted() {
        return undefined
      },
      setPlaybackRate() {
        return undefined
      },
      setVolume() {
        return undefined
      },
    }
  }, [onPause])

  useLayoutEffect(() => {
    if (!source) {
      return
    }

    calls.sources.push(source)

    if (onLoad) {
      onLoad()
    }
  // A new onLoad identity must not load the file again.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source])

  return null
})

function setSystemOptions(options: AudioModeCall) {
  calls.audioModes.push(options)
}

function observeAudioInterruptions(focus: string) {
  calls.audioFocus.push(focus)
}

function addSystemEventListener(name: string, callback: InterruptionListener) {
  if (name === 'interruption') {
    interruptionListener = callback
  }

  return {
    remove() {
      return undefined
    },
  }
}

async function show(info: LockMetadata) {
  if (!notificationVisible) {
    calls.lockScreens.push({
      active: true,
      controls: [...calls.controls],
      metadata: info,
    })
    notificationVisible = true

    return
  }

  calls.metadataUpdates.push(info)
}

async function hide() {
  if (!notificationVisible) {
    return
  }

  notificationVisible = false
  calls.clearLockScreenCount += 1
}

async function enableControl(control: string, enabled: boolean) {
  if (!enabled) {
    return
  }

  calls.controls.push(control)
}

function addEventListener(name: string, callback: RemoteCallback) {
  if (name === 'playbackNotificationPlay') {
    remote.play = callback
  } else if (name === 'playbackNotificationPause') {
    remote.pause = callback
  } else if (name === 'playbackNotificationNextTrack') {
    remote.next = callback
  } else if (name === 'playbackNotificationPreviousTrack') {
    remote.previous = callback
  } else if (name === 'playbackNotificationSeekTo') {
    remote.seek = callback
  }

  return {
    remove() {
      return undefined
    },
  }
}

export function audioApiModule() {
  return {
    Audio,
    AudioContext: MockAudioContext,
    AudioManager: {
      addSystemEventListener,
      observeAudioInterruptions,
      setSystemOptions,
    },
    PlaybackNotificationManager: {
      addEventListener,
      enableControl,
      hide,
      show,
    },
  }
}

export function emitInterruption(event: { shouldResume: boolean, type: string }) {
  if (!interruptionListener) {
    return
  }

  interruptionListener(event)
}

export function emitRemoteNext() {
  const next = remote.next

  if (!next) {
    return
  }

  next()
}

export function emitRemoteSeek(seconds: number) {
  const seek = remote.seek

  if (!seek) {
    return
  }

  seek({ value: seconds })
}

export function setFrequencyBands(level: number) {
  bandFill = level
}

export function playerCalls() {
  return calls
}

export function resetPlayback() {
  calls.audioFocus = []
  calls.audioModes = []
  calls.clearLockScreenCount = 0
  calls.controls = []
  calls.lockScreens = []
  calls.metadataUpdates = []
  calls.pauseCount = 0
  calls.playCount = 0
  calls.seekPositions = []
  calls.sources = []
  calls.volume = fullVolume
  gainLevel = fullVolume
  bandFill = 0
  notificationVisible = false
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
