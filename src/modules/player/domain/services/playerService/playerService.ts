// Modules
import { Track } from '@/core'

// DataSources
import { readBookmarks, writeBookmarks } from '../../../data/dataSources/bookmarksDataSource/bookmarksDataSource'
import { playerState } from '../../../data/dataSources/playerDataSource/playerDataSource'

// Types
import { Bookmark } from '../../types/bookmark/bookmark'
import { PlaybackState } from '../../types/playbackState/playbackState'
import { TrackStep } from '../../types/trackStep/trackStep'

// Third-Party Libs
import { AudioSource, createAudioPlayer, setAudioModeAsync } from 'expo-audio'


export { playerState }

const statusIntervalMs = 200
const startPosition = 0
const durationTimeoutMs = 8000

type PlaybackUpdate = {
  currentTime: number
  didJustFinish: boolean
  duration: number
  playing: boolean
  timeControlStatus?: string
}

const sourceFor = (track: Track): AudioSource => {
  return { uri: track.uri }
}

const audioPlayer = createAudioPlayer(null, {
  updateInterval: statusIntervalMs,
})

function followingIndex() {
  if (playerState.queueIndex < playerState.queue.length - 1) {
    return playerState.queueIndex + 1
  }

  return playerState.isRepeatOn ? 0 : undefined
}

function stepBetween(fromIndex: number, toIndex: number) {
  if (toIndex > fromIndex) {
    return TrackStep.Forward
  }

  if (toIndex < fromIndex) {
    return TrackStep.Back
  }

  return TrackStep.Jump
}

function loadTrack(index: number, step: TrackStep) {
  const track = playerState.queue[index]

  playerState.queueIndex = index
  playerState.trackStep = step
  playerState.isLoadingTrack = true
  playerState.track = track
  playerState.position = startPosition
  playerState.duration = track.duration
  audioPlayer.replace(sourceFor(track))
}

async function moveTo(index: number, step: TrackStep) {
  const isPlaying = playerState.playbackState === PlaybackState.Playing

  loadTrack(index, step)

  if (isPlaying) {
    await play()

    return
  }

  audioPlayer.pause()
}

function shuffled(tracks: Track[]) {
  const order = [...tracks]

  for (let index = order.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const swapped = order[index]

    order[index] = order[swapIndex]
    order[swapIndex] = swapped
  }

  return order
}

function finishTrack() {
  const index = followingIndex()

  // eslint-disable-next-line no-restricted-syntax -- Index 0 is a real queue position.
  if (index === undefined) {
    playerState.playbackState = PlaybackState.Stopped
    seek(startPosition).catch(() => {
      return undefined
    })

    return
  }

  loadTrack(index, TrackStep.Forward)
  play().catch(() => {
    return undefined
  })
}

function applyStatus(status: PlaybackUpdate) {
  if (status.duration > 0) {
    playerState.duration = status.duration
  }

  if (status.didJustFinish) {
    finishTrack()

    return
  }

  playerState.position = status.currentTime

  if (status.playing) {
    playerState.isLoadingTrack = false
    playerState.playbackState = PlaybackState.Playing

    return
  }

  if (playerState.playbackState === PlaybackState.Stopped) {
    return
  }

  if (status.timeControlStatus !== 'paused') {
    return
  }

  // A freshly loaded tone reports paused before it starts, which would flash the pause state.
  if (playerState.isLoadingTrack) {
    return
  }

  playerState.playbackState = PlaybackState.Paused
}

audioPlayer.addListener('playbackStatusUpdate', (status) => {
  applyStatus(status)
})

export async function play() {
  if (!playerState.track || playerState.queue.length === 0) {
    return
  }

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
  playerState.isLoadingTrack = false
  playerState.playbackState = PlaybackState.Paused
}

export async function stop() {
  playerState.isLoadingTrack = false
  playerState.playbackState = PlaybackState.Stopped
  audioPlayer.pause()
  await seek(startPosition)
}

export async function seek(position: number) {
  if (!playerState.track) {
    return
  }

  const duration = playerState.duration
  const target = duration > 0 ? Math.min(duration, Math.max(startPosition, position)) : startPosition

  playerState.position = target
  await audioPlayer.seekTo(target)
}

export async function next() {
  const index = followingIndex()

  // eslint-disable-next-line no-restricted-syntax -- Index 0 is a real queue position.
  if (index === undefined) {
    return
  }

  await moveTo(index, TrackStep.Forward)
}

export async function previous() {
  if (playerState.queueIndex === 0) {
    await seek(startPosition)

    return
  }

  await moveTo(playerState.queueIndex - 1, TrackStep.Back)
}

export async function playAt(index: number) {
  if (index < 0 || index >= playerState.queue.length) {
    return
  }

  loadTrack(index, stepBetween(playerState.queueIndex, index))
  await play()
}

export async function playQueue(tracks: Track[], index: number, title: string, position = startPosition, sourceId = title) {
  if (index < 0 || index >= tracks.length) {
    return
  }

  const upcoming = tracks.slice(index + 1)

  playerState.sourceQueue = [...tracks]
  playerState.queue = playerState.isShuffleOn ? [...tracks.slice(0, index + 1), ...shuffled(upcoming)] : [...tracks]
  playerState.queueTitle = title
  playerState.queueSourceId = sourceId
  loadTrack(index, TrackStep.Jump)

  if (position > startPosition) {
    await seek(position)
  }

  await play()
}

export async function playShuffled(tracks: Track[], title: string, sourceId = title) {
  if (tracks.length === 0) {
    return
  }

  playerState.isShuffleOn = true
  await playQueue(tracks, Math.floor(Math.random() * tracks.length), title, startPosition, sourceId)
}

export function toggleShuffle() {
  const current = playerState.track

  if (!current) {
    return
  }

  if (playerState.isShuffleOn) {
    playerState.isShuffleOn = false
    playerState.queue = [...playerState.sourceQueue]
    playerState.queueIndex = Math.max(0, playerState.queue.findIndex((track) => track.id === current.id))

    return
  }

  const played = playerState.queue.slice(0, playerState.queueIndex + 1)
  const upcoming = playerState.queue.slice(playerState.queueIndex + 1)

  playerState.isShuffleOn = true
  playerState.queue = [...played, ...shuffled(upcoming)]
}

export function toggleRepeat() {
  playerState.isRepeatOn = !playerState.isRepeatOn
}

export function setVolume(volume: number) {
  const level = Math.min(1, Math.max(0, volume))

  audioPlayer.volume = level
  playerState.volume = level
}

export function loadBookmarks() {
  playerState.bookmarks = readBookmarks()
}

export function addBookmark() {
  const track = playerState.track

  if (!track) {
    return
  }

  const position = playerState.position
  const trackBookmarks = playerState.bookmarks.filter((bookmark) => bookmark.trackId === track.id)
  const isTaken = trackBookmarks.some((bookmark) => Math.floor(bookmark.position) === Math.floor(position))

  if (isTaken) {
    return
  }

  const number = trackBookmarks.reduce((highest, bookmark) => Math.max(highest, bookmark.number), 0) + 1
  const bookmark: Bookmark = {
    id: `${track.id}-${number}`,
    trackId: track.id,
    position,
    number,
    createdAt: Date.now(),
  }
  const bookmarks = [...playerState.bookmarks, bookmark].sort((first, second) => first.position - second.position)

  playerState.bookmarks = bookmarks
  writeBookmarks(bookmarks)
}

export async function durationOf(uri: string) {
  const probe = createAudioPlayer({ uri })

  return new Promise<number | undefined>((resolve) => {
    let isSettled = false
    let timer: ReturnType<typeof setTimeout>

    const finish = (seconds: number | undefined) => {
      if (isSettled) {
        return
      }

      isSettled = true
      clearTimeout(timer)
      probe.remove()
      resolve(seconds)
    }

    timer = setTimeout(() => {
      finish(undefined)
    }, durationTimeoutMs)

    probe.addListener('playbackStatusUpdate', (status) => {
      if (status.isLoaded && status.duration > 0) {
        finish(status.duration)
      }
    })
  })
}
