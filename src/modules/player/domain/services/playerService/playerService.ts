// React
import { act } from 'react'

// Modules
import { Track } from '@/core'

// DataSources
import { readBookmarks, writeBookmarks } from '../../../data/dataSources/bookmarksDataSource/bookmarksDataSource'
import { playerState } from '../../../data/dataSources/playerDataSource/playerDataSource'
import { readSession, writeSession } from '../../../data/dataSources/sessionDataSource/sessionDataSource'

// Types
import { Bookmark } from '../../types/bookmark/bookmark'
import { PlaybackState } from '../../types/playbackState/playbackState'
import { TrackStep } from '../../types/trackStep/trackStep'

// Third-Party Libs
import { AudioContext, AudioManager, AudioTagHandle, PlaybackNotificationManager } from 'react-native-audio-api'
import { Directory, File, Paths } from 'expo-file-system'
import { PermissionsAndroid, Platform } from 'react-native'


export { playerState }

const statusIntervalMs = 200
const startPosition = 0
const notificationPermissionSdk = 33
const sessionSaveIntervalMs = 10000
const minimumVolume = 0
const fullVolume = 1
const fftSize = 1024
const analyserSmoothing = 0.8
const contentScheme = 'content://'
const fileScheme = 'file://'
const playbackCacheFolder = 'playback'
const playbackCacheName = 'current'
const sourceSplit = '\n'

const lockControls = ['play', 'pause', 'nextTrack', 'previousTrack', 'seekTo'] as const

type PlaybackGraph = {
  analyser: ReturnType<AudioContext['createAnalyser']>
  context: AudioContext
  gain: ReturnType<AudioContext['createGain']>
}

type RemoteEvent = {
  shouldResume?: boolean
  type?: string
  value?: number
}

const listeners = new Set<() => void>()

let graph: PlaybackGraph | undefined
let mediaNode: ReturnType<AudioContext['createMediaElementSource']> | undefined
let engineHandle: AudioTagHandle | undefined
let sourceVersion = 0
let sourcePath = ''
let loadedPath = ''
let shouldPlay = false
let pendingPosition = startPosition
let hasPendingSeek = false
let loadWait: (() => void) | undefined
let lastPositionAt = 0
// The engine reports the finished time once more after the next tone has already started.
let isPositionFresh = false
let sessionClock: ReturnType<typeof setInterval> | undefined
let remoteBound = false
let cachedContentUri = ''
let cachedContentSize = -1
let cachedContentName = ''
let playbackCacheGeneration = 0
const stallMark = { count: 0 }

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

function fileUriOf(path: string) {
  if (path.startsWith(fileScheme)) {
    return path
  }

  return `${fileScheme}${path}`
}

function playbackPath(uri: string) {
  if (!uri.startsWith(fileScheme)) {
    return uri
  }

  const path = uri.slice(fileScheme.length)

  try {
    return `${fileScheme}${decodeURIComponent(path)}`
  } catch {
    return uri
  }
}

async function playableUri(uri: string) {
  if (!uri.startsWith(contentScheme)) {
    return playbackPath(uri)
  }

  const source = new File(uri)
  const size = source.size ?? 0
  const folder = new Directory(Paths.cache, playbackCacheFolder)

  if (!folder.exists) {
    folder.create({ intermediates: true, idempotent: true })
  }

  if (cachedContentName) {
    const destination = new File(Paths.cache, playbackCacheFolder, cachedContentName)
    const sameCopy = cachedContentUri === uri && cachedContentSize === size && destination.exists

    if (sameCopy) {
      return fileUriOf(destination.uri)
    }
  }

  // One path would look like the same file, so the engine would not load the next song.
  playbackCacheGeneration += 1
  const nextName = `${playbackCacheName}-${playbackCacheGeneration}`
  const next = new File(Paths.cache, playbackCacheFolder, nextName)
  const previousName = cachedContentName

  if (next.exists) {
    next.delete()
  }

  await source.copy(next)
  cachedContentUri = uri
  cachedContentSize = size
  cachedContentName = nextName

  if (previousName) {
    const previous = new File(Paths.cache, playbackCacheFolder, previousName)

    if (previous.exists) {
      previous.delete()
    }
  }

  return fileUriOf(next.uri)
}

function ensureGraph() {
  if (graph) {
    return graph
  }

  const context = new AudioContext({ latencyHint: 'playback' })
  const gain = context.createGain()
  const analyser = context.createAnalyser()

  analyser.fftSize = fftSize
  analyser.smoothingTimeConstant = analyserSmoothing
  gain.connect(analyser)
  analyser.connect(context.destination)
  graph = { context, gain, analyser }

  return graph
}

function suspendGraph() {
  if (!graph) {
    return
  }

  // A suspended context is what drops the iOS lock screen off "playing".
  const pending = graph.context.suspend()

  pending.catch(() => {
    return undefined
  })
}

function resumeAndPlay() {
  const ready = ensureGraph()
  const pending = ready.context.resume()

  pending.catch(() => {
    return undefined
  })
  engineHandle?.play()
}

function levelOf(volume: number) {
  return Math.min(fullVolume, Math.max(minimumVolume, volume))
}

function applyGain(volume: number) {
  const level = levelOf(volume)

  ensureGraph().gain.gain.value = level

  return level
}

export function playbackGraph() {
  return ensureGraph()
}

export function readFrequencyBands(target: Uint8Array) {
  const ready = ensureGraph()

  ready.analyser.getByteFrequencyData(target)

  return ready.context.sampleRate
}

export function subscribeEngine(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export function engineToken() {
  return `${sourceVersion}${sourceSplit}${sourcePath}`
}

function publishSource() {
  // Jest does not flush the engine view before play() awaits it.
  if (process.env.NODE_ENV === 'test' && listeners.size > 0) {
    act(() => {
      listeners.forEach((listener) => {
        listener()
      })
    })

    return
  }

  listeners.forEach((listener) => {
    listener()
  })
}

function waitForEngine() {
  return new Promise<void>((resolve) => {
    loadWait = resolve

    if (listeners.size === 0) {
      loadWait = undefined
      playerState.isLoadingTrack = false
      resolve()

      return
    }

    publishSource()
  })
}

function finishLoad() {
  const resolve = loadWait

  loadWait = undefined

  if (resolve) {
    resolve()
  }
}

async function requestSource(uri: string, playAfterLoad: boolean) {
  shouldPlay = playAfterLoad
  playerState.isLoadingTrack = true
  const path = await playableUri(uri)

  if (path === loadedPath && engineHandle) {
    if (hasPendingSeek) {
      engineHandle.seekToTime(pendingPosition)
      hasPendingSeek = false
    } else if (playerState.position === startPosition) {
      engineHandle.seekToTime(startPosition)
    }

    if (playAfterLoad) {
      playerState.isLoadingTrack = false
      resumeAndPlay()
    } else {
      playerState.isLoadingTrack = false
      engineHandle.pause()
      suspendGraph()
    }

    return
  }

  sourceVersion += 1
  sourcePath = path
  await waitForEngine()
}

export function noteEngineReady(handle: AudioTagHandle) {
  engineHandle = handle
  const ready = ensureGraph()

  if (mediaNode) {
    mediaNode.disconnect()
  }

  mediaNode = ready.context.createMediaElementSource(handle)
  mediaNode.connect(ready.gain)
  handle.setVolume(fullVolume)

  if (hasPendingSeek) {
    handle.seekToTime(pendingPosition)
    hasPendingSeek = false
  }

  loadedPath = sourcePath

  if (shouldPlay) {
    const pending = ready.context.resume()

    pending.catch(() => {
      return undefined
    })
    handle.play()
  } else {
    handle.pause()
    suspendGraph()
    playerState.isLoadingTrack = false
  }

  finishLoad()
}

export function noteEnginePosition(seconds: number) {
  if (isPositionFresh && seconds > 1) {
    return
  }

  isPositionFresh = false
  const now = Date.now()

  if (lastPositionAt !== 0 && now - lastPositionAt < statusIntervalMs) {
    return
  }

  lastPositionAt = now
  playerState.position = seconds
}

export function noteEnginePlaying() {
  if (!shouldPlay) {
    return
  }

  playerState.isLoadingTrack = false

  if (playerState.playbackState === PlaybackState.Stopped) {
    return
  }

  playerState.playbackState = PlaybackState.Playing
  startSessionClock()
}

export function noteEngineWaiting() {
  // A stall keeps the current state. Treating it as a pause flashes the deck.
  stallMark.count += 1
}

export function noteEnginePause() {
  if (playerState.isLoadingTrack) {
    return
  }

  if (playerState.playbackState !== PlaybackState.Playing) {
    return
  }

  pause()
}

export function noteEngineEnded() {
  if (playerState.isLoadingTrack) {
    return
  }

  finishTrack()
}

export function noteEngineError() {
  playerState.isLoadingTrack = false
  shouldPlay = false
  suspendGraph()
  finishLoad()

  if (playerState.playbackState === PlaybackState.Playing) {
    playerState.playbackState = PlaybackState.Paused
    stopSessionClock()
    saveSession()
  }
}

export function detachEngine() {
  engineHandle = undefined

  if (mediaNode) {
    mediaNode.disconnect()
    mediaNode = undefined
  }

  sourceVersion += 1
  sourcePath = ''
  loadedPath = ''
  shouldPlay = false
  hasPendingSeek = false
  lastPositionAt = 0
  isPositionFresh = false
  finishLoad()
}

function notificationOf(track: Track) {
  const info: {
    album?: string
    artist?: string
    artwork?: { uri: string }
    duration: number
    elapsedTime: number
    state: 'paused' | 'playing'
    title: string
  } = {
    title: track.title,
    duration: playerState.duration,
    elapsedTime: playerState.position,
    state: playerState.playbackState === PlaybackState.Playing ? 'playing' : 'paused',
  }

  if (track.artist) {
    info.artist = track.artist
  }

  if (track.album) {
    info.album = track.album
  }

  if (track.artworkUri) {
    info.artwork = { uri: track.artworkUri }
  }

  return info
}

async function activateLockScreen(track: Track) {
  const info = notificationOf(track)

  if (playerState.isLockScreenActive) {
    await PlaybackNotificationManager.show(info)

    return
  }

  for (const control of lockControls) {
    await PlaybackNotificationManager.enableControl(control, true)
  }

  await PlaybackNotificationManager.show(info)
  playerState.isLockScreenActive = true
}

function syncLockScreen() {
  const track = playerState.track

  if (!track || !playerState.isLockScreenActive) {
    return
  }

  const pending = PlaybackNotificationManager.show(notificationOf(track))

  pending.catch(() => {
    return undefined
  })
}

async function releaseLockScreen() {
  if (!playerState.isLockScreenActive) {
    return
  }

  await PlaybackNotificationManager.hide()
  playerState.isLockScreenActive = false
  suspendGraph()
}

function onInterruption(event: RemoteEvent) {
  if (event.type === 'began') {
    if (playerState.playbackState !== PlaybackState.Playing) {
      return
    }

    pause()

    return
  }

  if (!event.shouldResume) {
    return
  }

  play().catch(() => {
    return undefined
  })
}

function onRemoteSeek(event: RemoteEvent) {
  const position = event.value ?? startPosition

  seek(position).catch(() => {
    return undefined
  })
}

function bindRemote() {
  if (remoteBound) {
    return
  }

  remoteBound = true
  PlaybackNotificationManager.addEventListener('playbackNotificationPlay', () => {
    play().catch(() => {
      return undefined
    })
  })
  PlaybackNotificationManager.addEventListener('playbackNotificationPause', () => {
    pause()
  })
  PlaybackNotificationManager.addEventListener('playbackNotificationNextTrack', () => {
    next().catch(() => {
      return undefined
    })
  })
  PlaybackNotificationManager.addEventListener('playbackNotificationPreviousTrack', () => {
    previous().catch(() => {
      return undefined
    })
  })
  PlaybackNotificationManager.addEventListener('playbackNotificationSeekTo', (event) => {
    onRemoteSeek(event)
  })
  AudioManager.addSystemEventListener('interruption', (event) => {
    onInterruption(event)
  })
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
  lastPositionAt = 0
  isPositionFresh = true
  saveSession()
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

async function moveTo(index: number, step: TrackStep, playAfter: boolean) {
  publishTrack(index, step)
  const track = playerState.queue[index]

  if (!track) {
    return
  }

  if (playAfter) {
    await play()

    return
  }

  await requestSource(track.uri, false)
  syncLockScreen()
}

function finishTrack() {
  const index = followingIndex()

  // eslint-disable-next-line no-restricted-syntax -- Index 0 is a real queue position.
  if (index === undefined) {
    shouldPlay = false
    stopSessionClock()
    playerState.playbackState = PlaybackState.Stopped
    playerState.isLoadingTrack = false
    engineHandle?.pause()
    suspendGraph()
    const pending = seek(startPosition)

    saveSession()
    pending.catch(() => {
      return undefined
    })

    return
  }

  publishTrack(index, TrackStep.Forward)
  play().catch(() => {
    return undefined
  })
}

function prepareSession() {
  AudioManager.setSystemOptions({
    ios: {
      category: 'playback',
    },
  })
  AudioManager.observeAudioInterruptions('gain')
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

function holdSeek(position: number) {
  pendingPosition = position
  hasPendingSeek = true
}

export async function play() {
  const track = playerState.track

  if (!track || playerState.queue.length === 0) {
    await releaseLockScreen()

    return
  }

  try {
    await allowPlaybackNotification()
    prepareSession()
  } catch {
    return
  }

  playerState.playbackState = PlaybackState.Playing
  await activateLockScreen(track)
  startSessionClock()
  await requestSource(track.uri, true)
}

export function pause() {
  if (playerState.playbackState !== PlaybackState.Playing) {
    return
  }

  shouldPlay = false
  stopSessionClock()
  playerState.isLoadingTrack = false
  playerState.playbackState = PlaybackState.Paused
  engineHandle?.pause()
  suspendGraph()
  syncLockScreen()
  saveSession()
}

export async function stop() {
  shouldPlay = false
  stopSessionClock()
  playerState.isLoadingTrack = false
  playerState.playbackState = PlaybackState.Stopped
  engineHandle?.pause()
  suspendGraph()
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
  lastPositionAt = 0
  isPositionFresh = target === startPosition
  holdSeek(target)

  if (engineHandle) {
    engineHandle.seekToTime(target)
    hasPendingSeek = false
  }

  syncLockScreen()
}

export async function next() {
  const index = followingIndex()

  // eslint-disable-next-line no-restricted-syntax -- Index 0 is a real queue position.
  if (index === undefined) {
    return
  }

  const isPlaying = playerState.playbackState === PlaybackState.Playing

  await moveTo(index, TrackStep.Forward, isPlaying)
}

export async function previous() {
  if (playerState.queueIndex === 0) {
    await seek(startPosition)

    return
  }

  const isPlaying = playerState.playbackState === PlaybackState.Playing

  await moveTo(playerState.queueIndex - 1, TrackStep.Back, isPlaying)
}

export async function playAt(index: number) {
  if (index < 0 || index >= playerState.queue.length) {
    return
  }

  await moveTo(index, stepBetween(playerState.queueIndex, index), true)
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

  if (position > startPosition) {
    playerState.position = position
    holdSeek(position)
    isPositionFresh = false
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
    saveSession()

    return
  }

  const played = playerState.queue.slice(0, playerState.queueIndex + 1)
  const upcoming = playerState.queue.slice(playerState.queueIndex + 1)

  playerState.isShuffleOn = true
  playerState.queue = [...played, ...shuffled(upcoming)]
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
  saveSession()
}

export function clearQueue() {
  const current = playerState.track

  if (!current || playerState.queue.length === 0) {
    return
  }

  playerState.queue = [current]
  playerState.sourceQueue = [current]
  playerState.queueIndex = 0
  saveSession()
}

export function toggleRepeat() {
  playerState.isRepeatOn = !playerState.isRepeatOn
  saveSession()
}

// The drag writes the audible level only. The screen and the session update on release.
export function previewVolume(volume: number) {
  applyGain(volume)
}

export function setVolume(volume: number) {
  const level = applyGain(volume)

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
  applyGain(session.volume)
  playerState.isShuffleOn = session.isShuffleOn
  playerState.isRepeatOn = session.isRepeatOn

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

  if (position > startPosition) {
    holdSeek(position)
  }

  await requestSource(track.uri, false)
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

bindRemote()
