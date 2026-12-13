// Modules
import { Track } from '@/core'

// DataSources
import { clearBookmarkFiles, replaceBookmarksFile, seedStoredFile, storedBookmarks, storedSession } from '../../../data/dataSources/bookmarksDataSource/bookmarksFileMock'
import { readSession, writeSession } from '../../../data/dataSources/sessionDataSource/sessionDataSource'

// Services
import { emitPlaybackStatus, emitPlaylistStatus, emitTrackChanged, playerCalls, resetPlayback, setProbeDuration } from './playerServiceMock'
import { addBookmark, addToQueue, clearQueue, durationOf, loadBookmarks, loadSession, next, pause, play, playAt, playNext, playerState, playQueue, playShuffled, previous, removeBookmark, removeFromQueue, seek, setVolume, stop, toggleRepeat, toggleShuffle } from './playerService'

// Types
import { PlaybackState } from '../../types/playbackState/playbackState'
import { TrackStep } from '../../types/trackStep/trackStep'


const firstLength = 6
const tappedPosition = 2
const firstId = 'midnight-drive'
const secondId = 'chrome-hearts'
const thirdId = 'signal-fade'
const lastIndex = 2
const markTime = 1_765_000_000_000
const libraryTitle = 'Library'
const durationTimeoutMs = 8000
const sessionSaveIntervalMs = 10000
const probeDuration = 12
const probeUri = 'file:///song.mp3'

const fixtureTracks: Track[] = [
  {
    id: firstId,
    title: 'Midnight Drive',
    artist: 'Neon Harbor',
    album: 'Harbor Lights',
    uri: 'file:///fixture-1.mp3',
    duration: firstLength,
  },
  {
    id: secondId,
    title: 'Chrome Hearts',
    artist: 'Mira Sol',
    album: 'Ultraviolet',
    uri: 'file:///fixture-2.mp3',
    duration: 8,
  },
  {
    id: thirdId,
    title: 'Signal Fade',
    artist: 'Low Orbit',
    album: 'Low Orbit',
    uri: 'file:///fixture-3.mp3',
    duration: 10,
  },
]

function seedQueue() {
  playerState.track = fixtureTracks[0]
  playerState.sourceQueue = [...fixtureTracks]
  playerState.queue = [...fixtureTracks]
  playerState.duration = fixtureTracks[0].duration
  playerState.queueTitle = 'Fixture'
  playerState.queueSourceId = 'Fixture'
  playerState.queueIndex = 0
}

jest.mock('expo-audio', () => {
  const mock = jest.requireActual('./playerServiceMock')

  return mock.expoAudioModule()
})

jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('../../../data/dataSources/bookmarksDataSource/bookmarksFileMock')

  return mock.bookmarksFileModule()
})

jest.mock('react-native-reanimated', () => {
  const mock = jest.requireActual('../../../data/dataSources/bookmarksDataSource/reanimatedMock')

  return mock.reanimatedModule()
})

function flushPromises() {
  return new Promise<void>((resolve) => {
    setImmediate(resolve)
  })
}

function moveToLastTone() {
  playerState.queueIndex = lastIndex
  playerState.track = fixtureTracks[lastIndex]
}

function queueIds() {
  return playerState.queue.map((track) => track.id)
}

function sourceIds() {
  return playerState.sourceQueue.map((track) => track.id)
}

describe('playerService', () => {
  beforeEach(() => {
    resetPlayback()
    seedQueue()
    clearBookmarkFiles()
    jest.spyOn(Date, 'now').mockReturnValue(markTime)
  })

  afterEach(() => {
    if (playerState.playbackState === PlaybackState.Playing) {
      pause()
    }

    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('does nothing without a queue', async () => {
    resetPlayback()

    await play()

    expect(playerCalls().playCount).toBe(0)
    expect(playerCalls().audioModes).toEqual([])
    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
  })

  it('does nothing without a track', () => {
    resetPlayback()

    addBookmark()

    expect(playerState.bookmarks).toEqual([])
    expect(storedBookmarks()).toBe('')
  })

  it('plays in the background', async () => {
    await play()

    expect(playerCalls().audioModes).toEqual([
      {
        interruptionMode: 'doNotMix',
        playsInSilentMode: true,
        shouldPlayInBackground: true,
      },
    ])
    expect(playerCalls().playCount).toBe(1)
    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('pauses and holds the position', () => {
    playerState.playbackState = PlaybackState.Playing
    playerState.position = tappedPosition

    pause()

    expect(playerCalls().pauseCount).toBe(1)
    expect(playerState.position).toBe(tappedPosition)
    expect(playerState.playbackState).toBe(PlaybackState.Paused)
  })

  it('returns to the start on stop', async () => {
    playerState.playbackState = PlaybackState.Playing
    playerState.position = tappedPosition

    await stop()

    expect(playerCalls().pauseCount).toBe(1)
    expect(playerCalls().seekPositions).toEqual([0])
    expect(playerState.position).toBe(0)
    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
  })

  it('moves to the tapped position', async () => {
    await seek(tappedPosition)

    expect(playerState.position).toBe(tappedPosition)
    expect(playerCalls().seekPositions).toEqual([tappedPosition])
  })

  it('stays at the end when the seek is past the tone', async () => {
    await seek(firstLength + 3)

    expect(playerState.position).toBe(firstLength)
    expect(playerCalls().seekPositions).toEqual([firstLength])
  })

  it('stays at the start when the seek is before the tone', async () => {
    await seek(-1)

    expect(playerState.position).toBe(0)
    expect(playerCalls().seekPositions).toEqual([0])
  })

  it('stores the position from a status update', () => {
    emitPlaybackStatus({
      currentTime: 2,
      didJustFinish: false,
      duration: firstLength,
      playing: true,
    })

    expect(playerState.position).toBe(2)
  })

  it('stores the duration from a status update', () => {
    emitPlaybackStatus({
      currentTime: 2,
      didJustFinish: false,
      duration: 5.9,
      playing: true,
    })

    expect(playerState.duration).toBe(5.9)
  })

  it('keeps playing while the tone is waiting', () => {
    playerState.playbackState = PlaybackState.Playing

    emitPlaybackStatus({
      currentTime: 1,
      didJustFinish: false,
      duration: firstLength,
      playing: false,
      timeControlStatus: 'waiting',
    })

    expect(playerState.playbackState).toBe(PlaybackState.Playing)
    expect(playerState.position).toBe(1)
  })

  it('marks paused when playback status is paused', () => {
    playerState.playbackState = PlaybackState.Playing

    emitPlaybackStatus({
      currentTime: 1,
      didJustFinish: false,
      duration: firstLength,
      playing: false,
      timeControlStatus: 'paused',
    })

    expect(playerState.playbackState).toBe(PlaybackState.Paused)
  })

  it('keeps playing while the next tone loads', async () => {
    playerState.playbackState = PlaybackState.Playing
    await next()

    emitPlaybackStatus({
      currentTime: 0,
      didJustFinish: false,
      duration: firstLength,
      playing: false,
      timeControlStatus: 'paused',
    })

    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('marks paused once the loaded tone has started', async () => {
    playerState.playbackState = PlaybackState.Playing
    await next()

    emitPlaybackStatus({
      currentTime: 0,
      didJustFinish: false,
      duration: firstLength,
      playing: true,
    })
    emitPlaybackStatus({
      currentTime: 1,
      didJustFinish: false,
      duration: firstLength,
      playing: false,
      timeControlStatus: 'paused',
    })

    expect(playerState.playbackState).toBe(PlaybackState.Paused)
  })

  it('stays stopped when a paused status arrives after stop', async () => {
    playerState.playbackState = PlaybackState.Playing
    await stop()

    emitPlaybackStatus({
      currentTime: 0,
      didJustFinish: false,
      duration: firstLength,
      playing: false,
    })

    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
  })

  it('loads the next tone from the start and keeps playing', async () => {
    playerState.playbackState = PlaybackState.Playing
    playerState.position = tappedPosition

    await next()

    expect(playerState.queueIndex).toBe(1)
    expect(playerState.track?.id).toBe(secondId)
    expect(playerState.position).toBe(0)
    expect(playerCalls().nextCount).toBe(1)
    expect(playerCalls().playCount).toBe(1)
  })

  it('keeps a stopped player stopped on next', async () => {
    await next()

    expect(playerState.track?.id).toBe(secondId)
    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
    expect(playerCalls().playCount).toBe(0)
  })

  it('stays on the last tone when next has nowhere to go', async () => {
    moveToLastTone()

    await next()

    expect(playerState.queueIndex).toBe(lastIndex)
    expect(playerCalls().nextCount).toBe(0)
  })

  it('wraps to the first tone on next with repeat', async () => {
    moveToLastTone()
    toggleRepeat()

    await next()

    expect(playerState.track?.id).toBe(firstId)
  })

  it('loads the previous tone', async () => {
    playerState.queueIndex = 1
    playerState.track = fixtureTracks[1]

    await previous()

    expect(playerState.track?.id).toBe(firstId)
    expect(playerCalls().previousCount).toBe(1)
  })

  it('steps forward on next', async () => {
    await next()

    expect(playerState.trackStep).toBe(TrackStep.Forward)
  })

  it('steps forward when next wraps to the first tone with repeat', async () => {
    moveToLastTone()
    toggleRepeat()

    await next()

    expect(playerState.trackStep).toBe(TrackStep.Forward)
  })

  it('steps back on previous', async () => {
    playerState.queueIndex = 1
    playerState.track = fixtureTracks[1]

    await previous()

    expect(playerState.trackStep).toBe(TrackStep.Back)
  })

  it('steps forward to a later tapped row', async () => {
    await playAt(lastIndex)

    expect(playerState.trackStep).toBe(TrackStep.Forward)
  })

  it('steps back to an earlier tapped row', async () => {
    moveToLastTone()

    await playAt(0)

    expect(playerState.trackStep).toBe(TrackStep.Back)
  })

  it('jumps when a new list starts', async () => {
    playerState.trackStep = TrackStep.Forward

    await playQueue([fixtureTracks[2], fixtureTracks[0]], 1, libraryTitle)

    expect(playerState.trackStep).toBe(TrackStep.Jump)
  })

  it('returns to the start of the first tone on previous', async () => {
    playerState.position = tappedPosition

    await previous()

    expect(playerState.track?.id).toBe(firstId)
    expect(playerState.position).toBe(0)
    expect(playerCalls().previousCount).toBe(0)
    expect(playerCalls().seekPositions).toEqual([0])
  })

  it('plays the next tone when one finishes', async () => {
    playerState.playbackState = PlaybackState.Playing

    emitPlaybackStatus({
      currentTime: firstLength,
      didJustFinish: true,
      duration: firstLength,
      playing: false,
    })
    await flushPromises()

    expect(playerState.track?.id).toBe(secondId)
    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('steps forward when a tone finishes', async () => {
    playerState.playbackState = PlaybackState.Playing

    emitPlaybackStatus({
      currentTime: firstLength,
      didJustFinish: true,
      duration: firstLength,
      playing: false,
    })
    await flushPromises()

    expect(playerState.trackStep).toBe(TrackStep.Forward)
  })

  it('stops at the start when the last tone finishes', () => {
    moveToLastTone()
    playerState.playbackState = PlaybackState.Playing

    emitPlaybackStatus({
      currentTime: 10,
      didJustFinish: true,
      duration: 10,
      playing: false,
    })

    expect(playerState.track?.id).toBe(thirdId)
    expect(playerState.position).toBe(0)
    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
  })

  it('starts over from the first tone when the last finishes with repeat', async () => {
    moveToLastTone()
    toggleRepeat()
    playerState.playbackState = PlaybackState.Playing

    emitPlaybackStatus({
      currentTime: 10,
      didJustFinish: true,
      duration: 10,
      playing: false,
    })
    await flushPromises()

    expect(playerState.track?.id).toBe(firstId)
    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('plays the tapped row', async () => {
    await playAt(lastIndex)

    expect(playerState.track?.id).toBe(thirdId)
    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('ignores a row outside the queue', async () => {
    await playAt(5)

    expect(playerState.track?.id).toBe(firstId)
    expect(playerCalls().skipped).toEqual([])
  })

  it('plays a list from the tapped song', async () => {
    await playQueue([fixtureTracks[2], fixtureTracks[0]], 1, libraryTitle)

    expect(queueIds()).toEqual([thirdId, firstId])
    expect(playerState.track?.id).toBe(firstId)
    expect(playerState.queueTitle).toBe(libraryTitle)
    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('names the source of a list after its title by default', async () => {
    await playQueue([fixtureTracks[1]], 0, libraryTitle)

    expect(playerState.queueSourceId).toBe(libraryTitle)
  })

  it('keeps the source id a screen hands over', async () => {
    await playQueue([fixtureTracks[1]], 0, 'Night Drive', 0, 'night-drive')

    expect(playerState.queueSourceId).toBe('night-drive')
  })

  it('starts a list at a bookmark', async () => {
    await playQueue([fixtureTracks[1]], 0, libraryTitle, 3)

    expect(playerState.position).toBe(3)
    expect(playerCalls().seekPositions).toEqual([3])
  })

  it('ignores a song outside the list', async () => {
    await playQueue([fixtureTracks[1]], 4, libraryTitle)

    expect(playerState.track?.id).toBe(firstId)
    expect(playerState.queueTitle).not.toBe(libraryTitle)
  })

  it('shuffles only the rest of a new list when shuffle is on', async () => {
    toggleShuffle()

    await playQueue([fixtureTracks[2], fixtureTracks[0], fixtureTracks[1]], 0, libraryTitle)

    expect(queueIds()[0]).toBe(thirdId)
    expect([...queueIds()].sort()).toEqual([secondId, firstId, thirdId])
  })

  it('turns shuffle on and plays a shuffled list', async () => {
    await playShuffled([fixtureTracks[2], fixtureTracks[0], fixtureTracks[1]], 'Night Drive', 'night-drive')

    expect(playerState.isShuffleOn).toBe(true)
    expect(playerState.queueSourceId).toBe('night-drive')
    expect(playerState.playbackState).toBe(PlaybackState.Playing)
    expect([...queueIds()].sort()).toEqual([secondId, firstId, thirdId])
  })

  it('does nothing for an empty shuffled list', async () => {
    await playShuffled([], 'Empty')

    expect(playerState.isShuffleOn).toBe(false)
    expect(playerState.queueTitle).not.toBe('Empty')
  })

  it('keeps the played tones in place when shuffle turns on', () => {
    playerState.queueIndex = 1
    playerState.track = fixtureTracks[1]

    toggleShuffle()

    expect(playerState.isShuffleOn).toBe(true)
    expect(queueIds().slice(0, 2)).toEqual([firstId, secondId])
  })

  it('keeps every tone in the queue when shuffle turns on', () => {
    toggleShuffle()

    expect([...queueIds()].sort()).toEqual([secondId, firstId, thirdId])
  })

  it('restores the order and keeps the current tone when shuffle turns off', () => {
    toggleShuffle()
    playerState.queueIndex = lastIndex
    playerState.track = playerState.queue[lastIndex]
    const currentId = playerState.track?.id

    toggleShuffle()

    expect(queueIds()).toEqual([firstId, secondId, thirdId])
    expect(playerState.queue[playerState.queueIndex].id).toBe(currentId)
  })

  it('turns repeat on and off', () => {
    toggleRepeat()
    const isOnAfterFirst = playerState.isRepeatOn

    toggleRepeat()

    expect([isOnAfterFirst, playerState.isRepeatOn]).toEqual([true, false])
  })

  it('sets the player volume', () => {
    setVolume(0.4)

    expect(playerCalls().volume).toBe(0.4)
    expect(playerState.volume).toBe(0.4)
  })

  it('keeps the volume at or above silence', () => {
    setVolume(-0.2)

    expect(playerState.volume).toBe(0)
  })

  it('keeps the volume at or below full', () => {
    setVolume(1.3)

    expect(playerState.volume).toBe(1)
  })

  it('marks the current position on the current tone', () => {
    playerState.position = 2.4

    addBookmark()

    expect(playerState.bookmarks).toEqual([
      {
        id: `${firstId}-1`,
        trackId: firstId,
        position: 2.4,
        number: 1,
        createdAt: markTime,
      },
    ])
  })

  it('numbers the marks of each tone on their own', () => {
    playerState.position = 1.2
    addBookmark()
    playerState.position = 4.5
    addBookmark()
    playerState.track = fixtureTracks[1]
    playerState.position = 3

    addBookmark()

    expect(playerState.bookmarks.map((bookmark) => `${bookmark.trackId}:${bookmark.number}`)).toEqual([
      `${firstId}:1`,
      `${secondId}:1`,
      `${firstId}:2`,
    ])
  })

  it('skips a second mark in the same second', () => {
    playerState.position = 2.1
    addBookmark()
    playerState.position = 2.8

    addBookmark()

    expect(playerState.bookmarks).toHaveLength(1)
  })

  it('keeps the marks in time order', () => {
    playerState.position = 4
    addBookmark()
    playerState.position = 1

    addBookmark()

    expect(playerState.bookmarks.map((bookmark) => bookmark.position)).toEqual([1, 4])
  })

  it('saves the marks on the device', () => {
    playerState.position = 3

    addBookmark()

    expect(JSON.parse(storedBookmarks())).toEqual([
      {
        id: `${firstId}-1`,
        trackId: firstId,
        position: 3,
        number: 1,
        createdAt: markTime,
      },
    ])
  })

  it('removes a mark and saves the list', () => {
    playerState.position = 3
    addBookmark()

    removeBookmark(`${firstId}-1`)

    expect(playerState.bookmarks).toEqual([])
    expect(JSON.parse(storedBookmarks())).toEqual([])
  })

  it('leaves the marks alone for an unknown id', () => {
    playerState.position = 3
    addBookmark()
    const saved = storedBookmarks()

    removeBookmark('missing')

    expect(playerState.bookmarks).toHaveLength(1)
    expect(storedBookmarks()).toBe(saved)
  })

  it('loads the marks saved on the device', () => {
    const drop = { id: `${secondId}-1`, trackId: secondId, position: 5, number: 1 }

    replaceBookmarksFile(JSON.stringify([drop]))

    loadBookmarks()

    expect(playerState.bookmarks).toEqual([drop])
  })

  it('reads the duration of a file', async () => {
    jest.useFakeTimers()
    setProbeDuration(probeUri, probeDuration)
    const pending = durationOf(probeUri)

    await jest.advanceTimersByTimeAsync(durationTimeoutMs)

    await expect(pending).resolves.toBe(probeDuration)
  })

  it('returns undefined after the timeout', async () => {
    jest.useFakeTimers()
    const pending = durationOf('file:///missing.mp3')

    await jest.advanceTimersByTimeAsync(durationTimeoutMs)

    await expect(pending).resolves.toBeUndefined()
  })

  it('removes the probe player', async () => {
    jest.useFakeTimers()
    setProbeDuration(probeUri, probeDuration)
    const pending = durationOf(probeUri)

    await jest.advanceTimersByTimeAsync(durationTimeoutMs)
    await pending

    expect(playerCalls().removeCount).toBe(1)
  })

  it('leaves playerState alone', async () => {
    jest.useFakeTimers()
    const trackId = playerState.track?.id
    const position = playerState.position
    const playbackState = playerState.playbackState

    setProbeDuration(probeUri, probeDuration)
    const pending = durationOf(probeUri)

    await jest.advanceTimersByTimeAsync(durationTimeoutMs)
    await pending

    expect(playerState.track?.id).toBe(trackId)
    expect(playerState.position).toBe(position)
    expect(playerState.playbackState).toBe(playbackState)
  })

  it('loads every queued track and skips to the index', async () => {
    await playQueue([fixtureTracks[2], fixtureTracks[0]], 1, libraryTitle)

    expect(playerCalls().added).toEqual([{ uri: fixtureTracks[2].uri }, { uri: fixtureTracks[0].uri }])
    expect(playerCalls().skipped).toEqual([1])
  })

  it('stays on the chosen song while the playlist reports the other tracks', async () => {
    await playQueue([fixtureTracks[0], fixtureTracks[1], fixtureTracks[2]], 1, libraryTitle)

    emitTrackChanged(0, 0)
    emitTrackChanged(0, 2)

    expect(playerState.queueIndex).toBe(1)
    expect(playerState.track?.id).toBe(fixtureTracks[1].id)

    emitPlaylistStatus({
      currentTime: 1,
      didJustFinish: false,
      duration: fixtureTracks[1].duration,
      playing: true,
    })
    emitTrackChanged(1, 2)

    expect(playerState.queueIndex).toBe(2)
  })

  it('asks the playlist for the next track', async () => {
    await next()

    expect(playerCalls().nextCount).toBe(1)
  })

  it('follows a track change from the lock screen', () => {
    emitTrackChanged(0, 1)

    expect(playerState.queueIndex).toBe(1)
    expect(playerState.track?.id).toBe(secondId)
    expect(playerState.position).toBe(0)
    expect(playerState.duration).toBe(fixtureTracks[1].duration)
    expect(playerState.trackStep).toBe(TrackStep.Forward)
  })

  it('refreshes the lock screen without moving when the playlist reports the current index', async () => {
    await play()
    playerState.position = tappedPosition

    emitTrackChanged(0, 0)

    expect(playerState.queueIndex).toBe(0)
    expect(playerState.position).toBe(tappedPosition)
    expect(playerCalls().metadataUpdates).toEqual([
      {
        title: fixtureTracks[0].title,
        artist: fixtureTracks[0].artist,
        albumTitle: fixtureTracks[0].album,
      },
    ])
  })

  it('sets the playlist loop to all when repeat is on', () => {
    toggleRepeat()

    expect(playerCalls().loop).toBe('all')

    toggleRepeat()

    expect(playerCalls().loop).toBe('none')
  })

  it('reloads the playlist in the shuffled order', () => {
    playerState.queueIndex = 1
    playerState.track = fixtureTracks[1]

    toggleShuffle()

    expect(playerCalls().added).toEqual(playerState.queue.map((track) => ({ uri: track.uri })))
    expect(playerCalls().skipped).toEqual([playerState.queueIndex])
  })

  it('activates the lock screen with next and previous', async () => {
    playerState.track = { ...fixtureTracks[0], artworkUri: 'file:///cover.jpg' }

    await play()

    expect(playerCalls().lockScreens).toEqual([
      {
        active: true,
        metadata: {
          title: 'Midnight Drive',
          artist: 'Neon Harbor',
          albumTitle: 'Harbor Lights',
          artworkUrl: 'file:///cover.jpg',
        },
        options: {
          showNextTrack: true,
          showPreviousTrack: true,
        },
      },
    ])
  })

  it('updates the lock screen when the track changes', async () => {
    await play()

    emitTrackChanged(0, 1)

    expect(playerCalls().metadataUpdates).toEqual([
      {
        title: fixtureTracks[1].title,
        artist: fixtureTracks[1].artist,
        albumTitle: fixtureTracks[1].album,
      },
    ])
  })

  it('leaves an empty artist out of the lock screen', async () => {
    playerState.track = { ...fixtureTracks[0], artist: '' }

    await play()

    expect(playerCalls().lockScreens[0]?.metadata).toEqual({
      title: 'Midnight Drive',
      albumTitle: 'Harbor Lights',
    })
  })

  it('stops playback at the end of the queue when repeat is off', () => {
    moveToLastTone()
    playerState.playbackState = PlaybackState.Playing

    emitPlaylistStatus({
      currentTime: 10,
      didJustFinish: true,
      duration: 10,
      playing: false,
    })

    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
    expect(playerState.position).toBe(0)
    expect(playerCalls().nextCount).toBe(0)
    expect(playerCalls().seekPositions).toEqual([0])
  })

  it('clears the lock screen when the queue is empty', async () => {
    await play()
    playerState.queue = []
    playerState.track = undefined

    await play()

    expect(playerCalls().clearLockScreenCount).toBe(1)
    expect(playerState.isLockScreenActive).toBe(false)
  })

  it('marks paused when playback stops for an interruption', () => {
    playerState.playbackState = PlaybackState.Playing

    emitPlaylistStatus({
      currentTime: 1,
      didJustFinish: false,
      duration: firstLength,
      playing: false,
    })

    expect(playerState.playbackState).toBe(PlaybackState.Paused)
  })

  it('inserts the next song after the current one', () => {
    playerState.position = tappedPosition

    playNext(fixtureTracks[2])

    expect(queueIds()).toEqual([firstId, thirdId, secondId, thirdId])
    expect(sourceIds()).toEqual([firstId, thirdId, secondId, thirdId])
    expect(playerState.queueIndex).toBe(0)
    expect(playerState.track?.id).toBe(firstId)
    expect(playerState.position).toBe(tappedPosition)
  })

  it('starts playing when the next song is chosen for an empty queue', async () => {
    resetPlayback()

    playNext(fixtureTracks[1])
    await flushPromises()

    expect(queueIds()).toEqual([secondId])
    expect(playerState.track?.id).toBe(secondId)
    expect(playerState.queueTitle).toBe(fixtureTracks[1].title)
    expect(playerState.queueSourceId).toBe(secondId)
    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('appends a song to the queue', () => {
    addToQueue(fixtureTracks[0])

    expect(queueIds()).toEqual([firstId, secondId, thirdId, firstId])
    expect(sourceIds()).toEqual([firstId, secondId, thirdId, firstId])
    expect(playerState.queueIndex).toBe(0)
    expect(playerState.track?.id).toBe(firstId)
  })

  it('keeps an appended song paused when the queue is empty', () => {
    resetPlayback()

    addToQueue(fixtureTracks[1])

    expect(queueIds()).toEqual([secondId])
    expect(playerState.track?.id).toBe(secondId)
    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
    expect(playerCalls().playCount).toBe(0)
  })

  it('keeps the current song when other rows are removed', () => {
    playerState.position = tappedPosition

    removeFromQueue([1, 0])

    expect(queueIds()).toEqual([firstId, thirdId])
    expect(sourceIds()).toEqual([firstId, thirdId])
    expect(playerState.queueIndex).toBe(0)
    expect(playerState.track?.id).toBe(firstId)
    expect(playerState.position).toBe(tappedPosition)
  })

  it('keeps the index on the current song when earlier rows go', () => {
    moveToLastTone()

    removeFromQueue([0])

    expect(queueIds()).toEqual([secondId, thirdId])
    expect(sourceIds()).toEqual([secondId, thirdId])
    expect(playerState.queueIndex).toBe(1)
    expect(playerState.track?.id).toBe(thirdId)
  })

  it('keeps only the current song when the queue is cleared', () => {
    playerState.queueIndex = 1
    playerState.track = fixtureTracks[1]
    playerState.position = tappedPosition

    clearQueue()

    expect(queueIds()).toEqual([secondId])
    expect(sourceIds()).toEqual([secondId])
    expect(playerState.queueIndex).toBe(0)
    expect(playerState.track?.id).toBe(secondId)
    expect(playerState.position).toBe(tappedPosition)
  })

  it('keeps a song played next when shuffle turns off', () => {
    playerState.queueIndex = 1
    playerState.track = fixtureTracks[1]
    toggleShuffle()

    playNext(fixtureTracks[0])
    toggleShuffle()

    expect(queueIds()).toEqual([firstId, secondId, firstId, thirdId])
    expect(playerState.queue[playerState.queueIndex].id).toBe(secondId)
  })

  it('sends each queue edit to the playlist', () => {
    playNext(fixtureTracks[1])
    addToQueue(fixtureTracks[2])
    removeFromQueue([2])
    clearQueue()

    expect(playerCalls().inserted).toEqual([{ source: { uri: fixtureTracks[1].uri }, index: 1 }])
    expect(playerCalls().added).toEqual([{ uri: fixtureTracks[2].uri }])
    expect(playerCalls().removed).toEqual([2, 3, 2, 1])
  })

  it('keeps playing while the playlist is buffering', () => {
    playerState.playbackState = PlaybackState.Playing

    emitPlaylistStatus({
      currentTime: 1,
      didJustFinish: false,
      duration: firstLength,
      isBuffering: true,
      playing: false,
    })

    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('saves the session on pause', () => {
    playerState.playbackState = PlaybackState.Playing
    playerState.position = tappedPosition
    playerState.volume = 0.4

    pause()

    const saved = readSession()

    expect(saved.position).toBe(tappedPosition)
    expect(saved.volume).toBe(0.4)
    expect(saved.queue.map((track) => track.id)).toEqual([firstId, secondId, thirdId])
    expect(saved.queueIndex).toBe(0)
  })

  it('saves the session when the track changes', () => {
    emitTrackChanged(0, 1)

    const saved = readSession()

    expect(saved.queueIndex).toBe(1)
    expect(saved.position).toBe(0)
  })

  it('saves the session every 10 seconds while playing', async () => {
    jest.useFakeTimers()
    await play()
    playerState.position = tappedPosition

    expect(storedSession()).toBe('')

    await jest.advanceTimersByTimeAsync(sessionSaveIntervalMs)

    expect(readSession().position).toBe(tappedPosition)
  })

  it('restores the queue paused', async () => {
    writeSession({
      queue: fixtureTracks,
      sourceQueue: fixtureTracks,
      queueIndex: 1,
      position: 3,
      volume: 0.4,
      isShuffleOn: true,
      isRepeatOn: true,
      queueTitle: 'Fixture',
      queueSourceId: 'Fixture',
    })

    for (const track of fixtureTracks) {
      seedStoredFile(track.id)
      seedStoredFile(`document/${track.id}`)
    }

    resetPlayback()
    await loadSession()

    expect(playerState.playbackState).toBe(PlaybackState.Paused)
    expect(playerState.track?.id).toBe(secondId)
    expect(playerState.position).toBe(3)
    expect(playerState.volume).toBe(0.4)
    expect(playerState.isShuffleOn).toBe(true)
    expect(playerState.isRepeatOn).toBe(true)
    expect(playerCalls().playCount).toBe(0)
    expect(playerCalls().lockScreens).toEqual([])
    expect(playerCalls().seekPositions).toEqual([3])
    expect(playerCalls().volume).toBe(0.4)
    expect(playerCalls().loop).toBe('all')
  })

  it('drops a song whose file is gone', async () => {
    writeSession({
      queue: fixtureTracks,
      sourceQueue: fixtureTracks,
      queueIndex: 1,
      position: 4,
      volume: 1,
      isShuffleOn: false,
      isRepeatOn: false,
      queueTitle: 'Fixture',
      queueSourceId: 'Fixture',
    })
    seedStoredFile(firstId)
    seedStoredFile(`document/${firstId}`)
    seedStoredFile(thirdId)
    seedStoredFile(`document/${thirdId}`)
    resetPlayback()

    await loadSession()

    expect(playerState.queue.map((track) => track.id)).toEqual([firstId, thirdId])
    expect(playerState.track?.id).toBe(thirdId)
    expect(playerState.position).toBe(0)
    expect(playerState.playbackState).toBe(PlaybackState.Paused)
  })

  it('does nothing when the session is empty', async () => {
    resetPlayback()

    await loadSession()

    expect(playerCalls().playCount).toBe(0)
    expect(playerState.track).toBeUndefined()
    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
  })
})
