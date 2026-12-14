// Modules
import { Track } from '@/core'

// DataSources
import { clearBookmarkFiles, fileCopyCount, replaceBookmarksFile, seedStoredFile, storedBookmarks, storedSession } from '../../../data/dataSources/bookmarksDataSource/bookmarksFileMock'
import { readSession, writeSession } from '../../../data/dataSources/sessionDataSource/sessionDataSource'

// Services
import { emitInterruption, emitRemoteNext, emitRemoteSeek, playerCalls, resetPlayback } from './playerServiceMock'
import { addBookmark, addToQueue, clearQueue, loadBookmarks, loadSession, next, noteEngineEnded, noteEnginePause, noteEnginePlaying, noteEnginePosition, noteEngineWaiting, pause, play, playAt, playNext, playerState, playQueue, playShuffled, previewVolume, previous, removeBookmark, removeFromQueue, seek, setVolume, stop, toggleRepeat, toggleShuffle } from './playerService'
import { PlayerEngineView } from './PlayerEngineView'

// Types
import { PlaybackState } from '../../types/playbackState/playbackState'
import { TrackStep } from '../../types/trackStep/trackStep'

// Third-Party Libs
import { render } from '@testing-library/react-native'


const firstLength = 6
const tappedPosition = 2
const firstId = 'midnight-drive'
const secondId = 'chrome-hearts'
const thirdId = 'signal-fade'
const lastIndex = 2
const markTime = 1_765_000_000_000
const libraryTitle = 'Library'
const sessionSaveIntervalMs = 10000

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

jest.mock('react-native-audio-api', () => {
  const mock = jest.requireActual('./playerServiceMock')

  return mock.audioApiModule()
})

jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('../../../data/dataSources/bookmarksDataSource/bookmarksFileMock')

  return mock.bookmarksFileModule()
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
  let engine: { unmount: () => void } | undefined

  beforeEach(async () => {
    resetPlayback()
    seedQueue()
    clearBookmarkFiles()
    jest.spyOn(Date, 'now').mockReturnValue(markTime)
    engine = await render(<PlayerEngineView />)
  })

  afterEach(() => {
    if (playerState.playbackState === PlaybackState.Playing) {
      pause()
    }

    engine?.unmount()
    engine = undefined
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
        ios: {
          category: 'playback',
        },
      },
    ])
    expect(playerCalls().audioFocus).toEqual(['gain'])
    expect(playerCalls().playCount).toBe(1)
    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('pauses and holds the position', async () => {
    await play()
    playerState.position = tappedPosition

    pause()

    expect(playerCalls().pauseCount).toBe(1)
    expect(playerState.position).toBe(tappedPosition)
    expect(playerState.playbackState).toBe(PlaybackState.Paused)
  })

  it('returns to the start on stop', async () => {
    await play()
    playerState.position = tappedPosition

    await stop()

    expect(playerCalls().pauseCount).toBe(1)
    expect(playerCalls().seekPositions).toEqual([0])
    expect(playerState.position).toBe(0)
    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
  })

  it('moves to the tapped position', async () => {
    await play()

    await seek(tappedPosition)

    expect(playerState.position).toBe(tappedPosition)
    expect(playerCalls().seekPositions).toEqual([tappedPosition])
  })

  it('stays at the end when the seek is past the tone', async () => {
    await play()

    await seek(firstLength + 3)

    expect(playerState.position).toBe(firstLength)
    expect(playerCalls().seekPositions).toEqual([firstLength])
  })

  it('stays at the start when the seek is before the tone', async () => {
    await play()

    await seek(-1)

    expect(playerState.position).toBe(0)
    expect(playerCalls().seekPositions).toEqual([0])
  })

  it('stores the position from the engine', () => {
    noteEnginePosition(2)

    expect(playerState.position).toBe(2)
  })

  it('keeps the track duration when the position moves', () => {
    noteEnginePosition(2)

    expect(playerState.position).toBe(2)
    expect(playerState.duration).toBe(firstLength)
  })

  it('keeps playing while the tone is waiting', () => {
    playerState.playbackState = PlaybackState.Playing

    noteEngineWaiting()
    noteEnginePosition(1)

    expect(playerState.playbackState).toBe(PlaybackState.Playing)
    expect(playerState.position).toBe(1)
  })

  it('marks paused when the engine pauses', () => {
    playerState.playbackState = PlaybackState.Playing

    noteEnginePause()

    expect(playerState.playbackState).toBe(PlaybackState.Paused)
  })

  it('keeps playing while the next tone loads', async () => {
    playerState.playbackState = PlaybackState.Playing
    await next()

    noteEnginePause()

    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('marks paused once the loaded tone has started', async () => {
    playerState.playbackState = PlaybackState.Playing
    await next()

    noteEnginePlaying()
    noteEnginePause()

    expect(playerState.playbackState).toBe(PlaybackState.Paused)
  })

  it('stays stopped when a pause arrives after stop', async () => {
    playerState.playbackState = PlaybackState.Playing
    await stop()

    noteEnginePause()

    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
  })

  it('loads the next tone from the start and keeps playing', async () => {
    playerState.playbackState = PlaybackState.Playing
    playerState.position = tappedPosition

    await next()

    expect(playerState.queueIndex).toBe(1)
    expect(playerState.track?.id).toBe(secondId)
    expect(playerState.position).toBe(0)
    expect(playerCalls().sources).toEqual([fixtureTracks[1].uri])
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
    expect(playerCalls().playCount).toBe(0)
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
    expect(playerCalls().sources).toEqual([fixtureTracks[0].uri])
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
    await play()
    playerState.position = tappedPosition

    await previous()

    expect(playerState.track?.id).toBe(firstId)
    expect(playerState.position).toBe(0)
    expect(playerCalls().seekPositions).toEqual([0])
  })

  it('plays the next tone when one finishes', async () => {
    playerState.playbackState = PlaybackState.Playing

    noteEngineEnded()
    await flushPromises()

    expect(playerState.track?.id).toBe(secondId)
    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('steps forward when a tone finishes', async () => {
    playerState.playbackState = PlaybackState.Playing

    noteEngineEnded()
    await flushPromises()

    expect(playerState.trackStep).toBe(TrackStep.Forward)
  })

  it('stops at the start when the last tone finishes', async () => {
    await play()
    moveToLastTone()
    playerState.playbackState = PlaybackState.Playing
    noteEnginePlaying()

    noteEngineEnded()

    expect(playerState.track?.id).toBe(thirdId)
    expect(playerState.position).toBe(0)
    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
  })

  it('starts over from the first tone when the last finishes with repeat', async () => {
    moveToLastTone()
    toggleRepeat()
    playerState.playbackState = PlaybackState.Playing

    noteEngineEnded()
    await flushPromises()

    expect(playerState.track?.id).toBe(firstId)
    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('rewinds the same tone when it finishes with repeat', async () => {
    await playQueue([fixtureTracks[0]], 0, libraryTitle)
    toggleRepeat()
    noteEnginePlaying()
    noteEnginePosition(firstLength)

    noteEngineEnded()
    await flushPromises()

    expect(playerState.track?.id).toBe(firstId)
    expect(playerState.position).toBe(0)
    expect(playerCalls().seekPositions).toEqual([0])
  })

  it('ignores the finished time once the next tone has started', async () => {
    playerState.playbackState = PlaybackState.Playing
    noteEnginePosition(firstLength)

    await next()
    noteEnginePosition(firstLength)

    expect(playerState.position).toBe(0)

    noteEnginePosition(0.4)

    expect(playerState.position).toBe(0.4)
  })

  it('plays the tapped row', async () => {
    await playAt(lastIndex)

    expect(playerState.track?.id).toBe(thirdId)
    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('ignores a row outside the queue', async () => {
    await playAt(5)

    expect(playerState.track?.id).toBe(firstId)
    expect(playerCalls().sources).toEqual([])
    expect(playerCalls().playCount).toBe(0)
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
    await playShuffled(
      [fixtureTracks[2], fixtureTracks[0], fixtureTracks[1]],
      'Night Drive',
      'night-drive',
    )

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

  it('previews the volume without saving it', () => {
    playerState.volume = 0.8

    previewVolume(0.2)

    expect(playerCalls().volume).toBe(0.2)
    expect(playerState.volume).toBe(0.8)
    expect(storedSession()).toBe('')
  })

  it('keeps a preview at or above silence', () => {
    previewVolume(-0.2)

    expect(playerCalls().volume).toBe(0)
  })

  it('keeps a preview at or below full', () => {
    previewVolume(1.3)

    expect(playerCalls().volume).toBe(1)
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

    expect(
      playerState.bookmarks.map((bookmark) => `${bookmark.trackId}:${bookmark.number}`),
    ).toEqual([`${firstId}:1`, `${secondId}:1`, `${firstId}:2`])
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

  it('plays a decoded file path', async () => {
    const track = { ...fixtureTracks[0], uri: 'file:///My%20Song.mp3' }

    playerState.track = track
    playerState.queue = [track]
    playerState.sourceQueue = [track]

    await play()

    expect(playerCalls().sources).toEqual(['file:///My Song.mp3'])
  })

  it('copies a content file into the cache before play', async () => {
    const uri = 'content://music/song.mp3'
    const track = { ...fixtureTracks[0], uri }

    playerState.track = track
    playerState.queue = [track]
    playerState.sourceQueue = [track]
    seedStoredFile(uri)
    seedStoredFile('cache/playback/current-1')

    await play()

    expect(playerCalls().sources).toEqual(['file://cache/playback/current-1'])
    const copies = fileCopyCount()

    await play()

    expect(fileCopyCount()).toBe(copies)
    expect(playerCalls().sources).toHaveLength(1)
  })

  it('loads the next content file from a new cache path', async () => {
    const firstUri = 'content://music/one.mp3'
    const secondUri = 'content://music/two.mp3'
    const first = { ...fixtureTracks[0], uri: firstUri }
    const second = { ...fixtureTracks[1], uri: secondUri }

    playerState.track = first
    playerState.queue = [first]
    playerState.sourceQueue = [first]
    seedStoredFile(firstUri)

    await play()

    playerState.track = second
    playerState.queue = [second]
    playerState.sourceQueue = [second]
    seedStoredFile(secondUri)

    await play()

    const sources = playerCalls().sources

    expect(sources).toHaveLength(2)
    expect(sources[0]).toMatch(/^file:\/\/cache\/playback\/current-\d+$/)
    expect(sources[1]).toMatch(/^file:\/\/cache\/playback\/current-\d+$/)
    expect(sources[1]).not.toBe(sources[0])
  })

  it('loads the chosen song from a list', async () => {
    await playQueue([fixtureTracks[2], fixtureTracks[0]], 1, libraryTitle)

    expect(playerState.queueIndex).toBe(1)
    expect(playerState.track?.id).toBe(fixtureTracks[0].id)
    expect(playerCalls().sources).toEqual([fixtureTracks[0].uri])
  })

  it('stays on the chosen song until that file has started', async () => {
    await playQueue([fixtureTracks[0], fixtureTracks[1], fixtureTracks[2]], 1, libraryTitle)

    noteEngineEnded()

    expect(playerState.queueIndex).toBe(1)
    expect(playerState.track?.id).toBe(fixtureTracks[1].id)

    noteEnginePlaying()
    noteEngineEnded()
    await flushPromises()

    expect(playerState.queueIndex).toBe(2)
  })

  it('loads the next tone when next is tapped', async () => {
    await next()

    expect(playerCalls().sources).toEqual([fixtureTracks[1].uri])
    expect(playerCalls().playCount).toBe(0)
  })

  it('follows the next control on the lock screen', () => {
    emitRemoteNext()

    expect(playerState.queueIndex).toBe(1)
    expect(playerState.track?.id).toBe(secondId)
    expect(playerState.position).toBe(0)
    expect(playerState.duration).toBe(fixtureTracks[1].duration)
    expect(playerState.trackStep).toBe(TrackStep.Forward)
  })

  it('seeks from the lock screen without changing the song', async () => {
    await play()

    emitRemoteSeek(tappedPosition)

    expect(playerState.queueIndex).toBe(0)
    expect(playerState.position).toBe(tappedPosition)
  })

  it('keeps the loaded song when repeat turns on', async () => {
    await play()
    const loaded = playerCalls().sources.length

    toggleRepeat()

    expect(playerState.isRepeatOn).toBe(true)
    expect(playerCalls().sources).toHaveLength(loaded)

    toggleRepeat()

    expect(playerState.isRepeatOn).toBe(false)
    expect(playerCalls().sources).toHaveLength(loaded)
  })

  it('keeps the loaded song when shuffle turns on', async () => {
    await play()
    const loaded = [...playerCalls().sources]

    playerState.queueIndex = 1
    playerState.track = fixtureTracks[1]
    toggleShuffle()

    expect(playerCalls().sources).toEqual(loaded)
    expect(playerState.queue[playerState.queueIndex].id).toBe(fixtureTracks[1].id)
  })

  it('activates the lock screen with next and previous', async () => {
    playerState.track = { ...fixtureTracks[0], artworkUri: 'file:///cover.jpg' }

    await play()

    expect(playerCalls().lockScreens).toEqual([
      {
        active: true,
        controls: ['play', 'pause', 'nextTrack', 'previousTrack', 'seekTo'],
        metadata: {
          title: 'Midnight Drive',
          artist: 'Neon Harbor',
          album: 'Harbor Lights',
          artwork: { uri: 'file:///cover.jpg' },
          duration: firstLength,
          elapsedTime: 0,
          state: 'playing',
        },
      },
    ])
  })

  it('updates the lock screen when the track changes', async () => {
    await play()

    await next()

    expect(playerCalls().metadataUpdates).toEqual([
      {
        title: fixtureTracks[1].title,
        artist: fixtureTracks[1].artist,
        album: fixtureTracks[1].album,
        duration: fixtureTracks[1].duration,
        elapsedTime: 0,
        state: 'playing',
      },
    ])
  })

  it('leaves an empty artist out of the lock screen', async () => {
    playerState.track = { ...fixtureTracks[0], artist: '' }

    await play()

    expect(playerCalls().lockScreens[0]?.metadata).toEqual({
      title: 'Midnight Drive',
      album: 'Harbor Lights',
      duration: firstLength,
      elapsedTime: 0,
      state: 'playing',
    })
  })

  it('stops playback at the end of the queue when repeat is off', async () => {
    await play()
    moveToLastTone()
    playerState.playbackState = PlaybackState.Playing
    noteEnginePlaying()

    noteEngineEnded()

    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
    expect(playerState.position).toBe(0)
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

    emitInterruption({ shouldResume: false, type: 'began' })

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

  it('keeps the loaded song when the queue changes', async () => {
    await play()
    const loaded = [...playerCalls().sources]

    playNext(fixtureTracks[1])
    addToQueue(fixtureTracks[2])
    removeFromQueue([2])
    clearQueue()

    expect(playerCalls().sources).toEqual(loaded)
    expect(playerState.track?.id).toBe(firstId)
  })

  it('keeps playing while the tone is buffering', () => {
    playerState.playbackState = PlaybackState.Playing

    noteEngineWaiting()
    noteEnginePosition(1)

    expect(playerState.playbackState).toBe(PlaybackState.Playing)
    expect(playerState.position).toBe(1)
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

  it('saves the session when the track changes', async () => {
    await next()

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
