// Modules
import { Track } from '@/core'

// DataSources
import { readBookmarks, writeBookmarks } from '../../../data/dataSources/bookmarksDataSource/bookmarksDataSource'
import { playerState } from '../../../data/dataSources/playerDataSource/playerDataSource'
import { readSession, writeSession } from '../../../data/dataSources/sessionDataSource/sessionDataSource'

// Types
import { Bookmark } from '../../types/bookmark/bookmark'
import { PlaybackState } from '../../types/playbackState/playbackState'
import { PlaylistMove } from '../../types/playlistMove/playlistMove'
import { TrackStep } from '../../types/trackStep/trackStep'

// Third-Party Libs
import { AudioMetadata, AudioSource, createAudioPlayer, createAudioPlaylist, setAudioModeAsync } from 'expo-audio'
import { File } from 'expo-file-system'
import { PermissionsAndroid, Platform } from 'react-native'


export { playerState }

const statusIntervalMs = 200
const startPosition = 0
const durationTimeoutMs = 8000
const notificationPermissionSdk = 33
const sessionSaveIntervalMs = 10000

type PlaybackUpdate = {
  currentTime: number
  didJustFinish: boolean
  duration: number
  isBuffering?: boolean
  playing: boolean
  timeControlStatus?: string
}

const sourceFor = (track: Track): AudioSource => {
  return { uri: track.uri }
}

const audioPlaylist = createAudioPlaylist({
  sources: [],
  updateInterval: statusIntervalMs,
  loop: 'none',
})

// A queue edit can report a pause or a new index while the same song keeps playing.
let isAdjustingQueue = false
let isLoadingQueue = false
let sessionClock: ReturnType<typeof setInterval> | undefined

function stopSessionClock() {
  // eslint-disable-next-line no-restricted-syntax -- A timer id of 0 would still be a live clock.
  if (sessionClock === undefined) {
    return
  }

  clearInterval(sessionClock)
  sessionClock = undefined
}

function saveSession() {
  writeSession({
    queue: [...playerState.queue],
    sourceQueue: [...playerState.sourceQueue],
    queueIndex: playerState.queueIndex,
    position: playerState.position,
    volume: playerState.volume,
    isShuffleOn: playerState.isShuffleOn,
    isRepeatOn: playerState.isRepeatOn,
    queueTitle: playerState.queueTitle,
    queueSourceId: playerState.queueSourceId,
  })
}

function startSessionClock() {
  // eslint-disable-next-line no-restricted-syntax -- A timer id of 0 would still be a live clock.
  if (sessionClock !== undefined) {
    return
  }

  sessionClock = setInterval(() => {
    saveSession()
  }, sessionSaveIntervalMs)
}

function stillThere(track: Track) {
  try {
    return new File(track.uri).exists
  } catch {
    return false
  }
}

function indexOfTrack(tracks: readonly Track[], id: string) {
  return tracks.findIndex((track) => track.id === id)
}

function restoredPlace(original: readonly Track[], queueIndex: number, kept: readonly Track[]) {
  const current = original[queueIndex]

  if (current) {
    const at = indexOfTrack(kept, current.id)

    if (at >= 0) {
      return { index: at, keepPosition: true }
    }
  }

  const lastPlace = original.length - 1
  const start = queueIndex < lastPlace ? queueIndex : lastPlace

  for (let place = start + 1; place < original.length; place += 1) {
    const track = original[place]

    if (!track) {
      continue
    }

    const at = indexOfTrack(kept, track.id)

    if (at >= 0) {
      return { index: at, keepPosition: false }
    }
  }

  // Nothing is left after the current song, so step back to the nearest one.
  for (let place = start - 1; place >= 0; place -= 1) {
    const track = original[place]

    if (!track) {
      continue
    }

    const at = indexOfTrack(kept, track.id)

    if (at >= 0) {
      return { index: at, keepPosition: false }
    }
  }

  return undefined
}

function metadataOf(track: Track): AudioMetadata {
  const metadata: AudioMetadata = {
    title: track.title,
  }

  if (track.artist) {
    metadata.artist = track.artist
  }

  if (track.album) {
    metadata.albumTitle = track.album
  }

  if (track.artworkUri) {
    metadata.artworkUrl = track.artworkUri
  }

  return metadata
}

function updateLockScreen(track: Track) {
  if (!playerState.isLockScreenActive) {
    return
  }

  audioPlaylist.updateLockScreenMetadata(metadataOf(track))
}

function showLockScreen(track: Track) {
  if (playerState.isLockScreenActive) {
    return
  }

  audioPlaylist.setActiveForLockScreen(true, metadataOf(track), {
    showNextTrack: true,
    showPreviousTrack: true,
  })
  playerState.isLockScreenActive = true
}

function releaseLockScreen() {
  if (!playerState.isLockScreenActive) {
    return
  }

  audioPlaylist.clearLockScreenControls()
  playerState.isLockScreenActive = false
}

function publishTrack(index: number, step: TrackStep) {
  const track = playerState.queue[index]

  if (!track) {
    return
  }

  playerState.queueIndex = index
  playerState.trackStep = step
  playerState.isLoadingTrack = true
  playerState.track = track
  playerState.position = startPosition
  playerState.duration = track.duration
  updateLockScreen(track)
  saveSession()
}

function mirrorQueue(index: number) {
  const isPlaying = playerState.playbackState === PlaybackState.Playing

  isLoadingQueue = true

  // clear() reports paused. Ignore that while a playing queue is rebuilt.
  if (isPlaying) {
    playerState.isLoadingTrack = true
  }

  audioPlaylist.clear()

  for (const track of playerState.queue) {
    audioPlaylist.add(sourceFor(track))
  }

  audioPlaylist.skipTo(index)

  if (isPlaying) {
    audioPlaylist.play()
  }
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

function movePlaylist(kind: PlaylistMove, index: number) {
  if (kind === PlaylistMove.Next) {
    audioPlaylist.next()

    return
  }

  if (kind === PlaylistMove.Previous) {
    audioPlaylist.previous()

    return
  }

  audioPlaylist.skipTo(index)
}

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

async function moveTo(index: number, step: TrackStep, kind: PlaylistMove, shouldPlay: boolean) {
  publishTrack(index, step)
  movePlaylist(kind, index)

  if (shouldPlay) {
    await play()

    return
  }

  audioPlaylist.pause()
}

function finishTrack() {
  const index = followingIndex()

  // eslint-disable-next-line no-restricted-syntax -- Index 0 is a real queue position.
  if (index === undefined) {
    stopSessionClock()
    playerState.playbackState = PlaybackState.Stopped
    const pending = seek(startPosition)

    saveSession()
    pending.catch(() => {
      return undefined
    })

    return
  }

  publishTrack(index, TrackStep.Forward)
  audioPlaylist.skipTo(index)
  play().catch(() => {
    return undefined
  })
}

function editPlaylist(change: () => void) {
  isAdjustingQueue = true
  isLoadingQueue = true

  try {
    change()
  } finally {
    isAdjustingQueue = false
  }
}

async function allowPlaybackNotification() {
  if (Platform.OS !== 'android' || Platform.Version < notificationPermissionSdk) {
    return
  }

  const alreadyGranted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS)

  if (alreadyGranted) {
    return
  }

  await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS)
}

function insertedAt(tracks: Track[], index: number, track: Track) {
  return [...tracks.slice(0, index), track, ...tracks.slice(index)]
}

function insertAfter(tracks: Track[], after: Track, track: Track) {
  const index = tracks.indexOf(after)

  if (index < 0) {
    return [...tracks, track]
  }

  return insertedAt(tracks, index + 1, track)
}

function withoutIndex(tracks: Track[], index: number) {
  return [...tracks.slice(0, index), ...tracks.slice(index + 1)]
}

function withoutTrack(tracks: Track[], track: Track) {
  const index = tracks.indexOf(track)

  if (index < 0) {
    return tracks
  }

  return withoutIndex(tracks, index)
}

function applyStatus(status: PlaybackUpdate) {
  if (isAdjustingQueue) {
    return
  }

  // Adding every song reports a finish or a new index before the chosen one is ready.
  if (isLoadingQueue) {
    if (status.didJustFinish) {
      return
    }

    if (status.playing) {
      isLoadingQueue = false
    }
  }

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
    startSessionClock()

    return
  }

  if (playerState.playbackState === PlaybackState.Stopped) {
    return
  }

  if (status.isBuffering) {
    return
  }

  // Playlist status has no time control field. A phone call reports playing as false.
  if (status.timeControlStatus && status.timeControlStatus !== 'paused') {
    return
  }

  // A freshly loaded tone reports paused before it starts, which would flash the pause state.
  if (playerState.isLoadingTrack) {
    return
  }

  if (playerState.playbackState === PlaybackState.Playing) {
    stopSessionClock()
    saveSession()
  }

  playerState.playbackState = PlaybackState.Paused
}

function onTrackChanged(event: { previousIndex: number, currentIndex: number }) {
  if (isAdjustingQueue || isLoadingQueue) {
    return
  }

  const track = playerState.queue[event.currentIndex]

  if (!track) {
    return
  }

  // skipTo reports the index already stored, so only the lock screen needs a refresh.
  if (event.currentIndex === playerState.queueIndex) {
    updateLockScreen(track)

    return
  }

  playerState.queueIndex = event.currentIndex
  playerState.trackStep = stepBetween(event.previousIndex, event.currentIndex)
  playerState.isLoadingTrack = true
  playerState.track = track
  playerState.position = startPosition
  playerState.duration = track.duration
  updateLockScreen(track)
  saveSession()
}

audioPlaylist.addListener('playlistStatusUpdate', (status) => {
  applyStatus(status)
})

audioPlaylist.addListener('trackChanged', (event) => {
  onTrackChanged(event)
})

export async function play() {
  const track = playerState.track

  if (!track || playerState.queue.length === 0) {
    releaseLockScreen()

    return
  }

  try {
    await allowPlaybackNotification()
    await setAudioModeAsync({
      interruptionMode: 'doNotMix',
      playsInSilentMode: true,
      shouldPlayInBackground: true,
    })
  } catch {
    return
  }

  audioPlaylist.play()
  playerState.playbackState = PlaybackState.Playing
  showLockScreen(track)
  startSessionClock()
}

export function pause() {
  isLoadingQueue = false

  if (playerState.playbackState !== PlaybackState.Playing) {
    return
  }

  stopSessionClock()
  audioPlaylist.pause()
  playerState.isLoadingTrack = false
  playerState.playbackState = PlaybackState.Paused
  saveSession()
}

export async function stop() {
  isLoadingQueue = false
  stopSessionClock()
  playerState.isLoadingTrack = false
  playerState.playbackState = PlaybackState.Stopped
  audioPlaylist.pause()
  await seek(startPosition)
  saveSession()
}

export async function seek(position: number) {
  if (!playerState.track) {
    return
  }

  const duration = playerState.duration
  const target = duration > 0 ? Math.min(duration, Math.max(startPosition, position)) : startPosition

  playerState.position = target
  await audioPlaylist.seekTo(target)
}

export async function next() {
  const index = followingIndex()

  // eslint-disable-next-line no-restricted-syntax -- Index 0 is a real queue position.
  if (index === undefined) {
    return
  }

  const isPlaying = playerState.playbackState === PlaybackState.Playing

  await moveTo(index, TrackStep.Forward, PlaylistMove.Next, isPlaying)
}

export async function previous() {
  if (playerState.queueIndex === 0) {
    await seek(startPosition)

    return
  }

  const isPlaying = playerState.playbackState === PlaybackState.Playing

  await moveTo(playerState.queueIndex - 1, TrackStep.Back, PlaylistMove.Previous, isPlaying)
}

export async function playAt(index: number) {
  if (index < 0 || index >= playerState.queue.length) {
    return
  }

  await moveTo(index, stepBetween(playerState.queueIndex, index), PlaylistMove.Skip, true)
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
  publishTrack(index, TrackStep.Jump)
  mirrorQueue(index)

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
    mirrorQueue(playerState.queueIndex)
    saveSession()

    return
  }

  const played = playerState.queue.slice(0, playerState.queueIndex + 1)
  const upcoming = playerState.queue.slice(playerState.queueIndex + 1)

  playerState.isShuffleOn = true
  playerState.queue = [...played, ...shuffled(upcoming)]
  mirrorQueue(playerState.queueIndex)
  saveSession()
}

export function playNext(track: Track) {
  const current = playerState.track

  if (!current || playerState.queue.length === 0) {
    playQueue([track], 0, track.title, startPosition, track.id).catch(() => {
      return undefined
    })

    return
  }

  const index = playerState.queueIndex + 1

  playerState.queue = insertedAt(playerState.queue, index, track)
  playerState.sourceQueue = insertAfter(playerState.sourceQueue, current, track)
  editPlaylist(() => {
    audioPlaylist.insert(sourceFor(track), index)
  })
  saveSession()
}

export function addToQueue(track: Track) {
  const isEmpty = playerState.queue.length === 0

  playerState.queue = [...playerState.queue, track]
  playerState.sourceQueue = [...playerState.sourceQueue, track]

  if (isEmpty) {
    playerState.queueIndex = 0
    playerState.track = track
    playerState.duration = track.duration
    playerState.position = startPosition
    playerState.queueTitle = track.title
    playerState.queueSourceId = track.id
  }

  editPlaylist(() => {
    audioPlaylist.add(sourceFor(track))
  })
  saveSession()
}

export function removeFromQueue(indices: number[]) {
  const current = playerState.track

  if (!current || playerState.queue.length === 0) {
    return
  }

  const currentIndex = playerState.queueIndex
  const removable = indices.filter((index, place) => {
    return index !== currentIndex && index >= 0 && index < playerState.queue.length && indices.indexOf(index) === place
  })

  if (removable.length === 0) {
    return
  }

  const removed = removable.map((index) => playerState.queue[index])
  const descending = [...removable].sort((left, right) => right - left)
  let queue = playerState.queue
  let sourceQueue = playerState.sourceQueue

  for (const index of descending) {
    queue = withoutIndex(queue, index)
  }

  if (playerState.isShuffleOn) {
    for (const track of removed) {
      sourceQueue = withoutTrack(sourceQueue, track)
    }
  } else {
    for (const index of descending) {
      sourceQueue = withoutIndex(sourceQueue, index)
    }
  }

  const earlier = removable.filter((index) => index < currentIndex).length

  playerState.queue = queue
  playerState.sourceQueue = sourceQueue
  playerState.queueIndex = currentIndex - earlier
  editPlaylist(() => {
    for (const index of descending) {
      audioPlaylist.remove(index)
    }
  })
  saveSession()
}

export function clearQueue() {
  const current = playerState.track

  if (!current || playerState.queue.length === 0) {
    return
  }

  const currentIndex = playerState.queueIndex
  const descending = playerState.queue
    .map((_, index) => index)
    .filter((index) => index !== currentIndex)
    .sort((left, right) => right - left)

  playerState.queue = [current]
  playerState.sourceQueue = [current]
  playerState.queueIndex = 0
  editPlaylist(() => {
    for (const index of descending) {
      audioPlaylist.remove(index)
    }
  })
  saveSession()
}

export function toggleRepeat() {
  playerState.isRepeatOn = !playerState.isRepeatOn
  audioPlaylist.loop = playerState.isRepeatOn ? 'all' : 'none'
  saveSession()
}

export function setVolume(volume: number) {
  const level = Math.min(1, Math.max(0, volume))

  audioPlaylist.volume = level
  playerState.volume = level
  saveSession()
}

export function loadBookmarks() {
  playerState.bookmarks = readBookmarks()
}

export async function loadSession() {
  const session = readSession()
  const queue = session.queue.filter(stillThere)
  const sourceQueue = session.sourceQueue.filter(stillThere)

  playerState.volume = session.volume
  audioPlaylist.volume = session.volume
  playerState.isShuffleOn = session.isShuffleOn
  playerState.isRepeatOn = session.isRepeatOn
  audioPlaylist.loop = session.isRepeatOn ? 'all' : 'none'

  if (queue.length === 0) {
    return
  }

  const place = restoredPlace(session.queue, session.queueIndex, queue)

  if (!place) {
    return
  }

  const track = queue[place.index]

  if (!track) {
    return
  }

  const position = place.keepPosition ? session.position : startPosition

  playerState.queue = queue
  playerState.sourceQueue = sourceQueue.length > 0 ? sourceQueue : [...queue]
  playerState.queueTitle = session.queueTitle
  playerState.queueSourceId = session.queueSourceId
  playerState.queueIndex = place.index
  playerState.track = track
  playerState.duration = track.duration
  playerState.position = position
  playerState.trackStep = TrackStep.Jump
  playerState.isLoadingTrack = false
  playerState.playbackState = PlaybackState.Paused
  mirrorQueue(place.index)
  audioPlaylist.pause()

  if (position > startPosition) {
    await seek(position)
  }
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

export function removeBookmark(id: string) {
  const bookmarks = playerState.bookmarks.filter((bookmark) => bookmark.id !== id)

  if (bookmarks.length === playerState.bookmarks.length) {
    return
  }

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
