// Modules
import { Track } from '@/core'

// DataSources
import { clearBookmarkFiles } from '../../../data/dataSources/bookmarksDataSource/bookmarksFileMock'

// Services
import { pause, playerState } from '../../../domain/services/playerService/playerService'
import { resetPlayback } from '../../../domain/services/playerService/playerServiceMock'

// Types
import { PlaybackState } from '../../../domain/types/playbackState/playbackState'
import { TrackStep } from '../../../domain/types/trackStep/trackStep'

// Third-Party Libs
import { act, renderHook } from '@testing-library/react-native'

// Hooks
import { usePlayer } from './usePlayer'


const lastIndex = 2
const firstId = 'midnight-drive'
const secondId = 'chrome-hearts'
const thirdId = 'signal-fade'

const fixtureTracks: Track[] = [
  {
    id: firstId,
    title: 'Midnight Drive',
    artist: 'Neon Harbor',
    uri: 'file:///fixture-1.mp3',
    duration: 6,
  },
  {
    id: secondId,
    title: 'Chrome Hearts',
    artist: 'Mira Sol',
    uri: 'file:///fixture-2.mp3',
    duration: 8,
  },
  {
    id: thirdId,
    title: 'Signal Fade',
    artist: 'Low Orbit',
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
  const mock = jest.requireActual('../../../domain/services/playerService/playerServiceMock')

  return mock.audioApiModule()
})

jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('../../../data/dataSources/bookmarksDataSource/bookmarksFileMock')

  return mock.bookmarksFileModule()
})

describe('usePlayer', () => {
  beforeEach(() => {
    resetPlayback()
    seedQueue()
    clearBookmarkFiles()
  })

  afterEach(async () => {
    if (playerState.playbackState !== PlaybackState.Playing) {
      return
    }

    await act(async () => {
      pause()
    })
  })

  it('returns no track and no bookmarks before a queue starts', async () => {
    resetPlayback()
    const { result } = await renderHook(() => usePlayer())

    expect(result.current.hasTrack).toBe(false)
    expect(result.current.track).toBeUndefined()
    expect(result.current.bookmarks).toEqual([])
  })

  it('returns the queued track while playback is stopped', async () => {
    const { result } = await renderHook(() => usePlayer())

    expect(result.current.playbackState).toBe(PlaybackState.Stopped)
    expect(result.current.hasTrack).toBe(true)
    expect(result.current.track?.id).toBe(firstId)
  })

  it('shows playing after play', async () => {
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      await result.current.play()
    })

    expect(result.current.playbackState).toBe(PlaybackState.Playing)
  })

  it('shows the volume after a change', async () => {
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      result.current.setVolume(0.3)
    })

    expect(result.current.volume).toBe(0.3)
  })

  it('keeps the shown volume during a preview', async () => {
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      result.current.setVolume(0.8)
    })

    await act(async () => {
      result.current.previewVolume(0.2)
    })

    expect(result.current.volume).toBe(0.8)
  })

  it('enables next while a tone follows', async () => {
    const { result } = await renderHook(() => usePlayer())

    expect(result.current.isNextEnabled).toBe(true)
  })

  it('disables next on the last tone', async () => {
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      await result.current.playAt(lastIndex)
    })

    expect(result.current.isNextEnabled).toBe(false)
  })

  it('enables next on the last tone with repeat', async () => {
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      await result.current.playAt(lastIndex)
      result.current.toggleRepeat()
    })

    expect(result.current.isNextEnabled).toBe(true)
  })

  it('points up next at the following tone', async () => {
    const { result } = await renderHook(() => usePlayer())

    expect(result.current.nextIndex).toBe(1)
  })

  it('has nothing up next on the last tone', async () => {
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      await result.current.playAt(lastIndex)
    })

    expect(result.current.nextIndex).toBeUndefined()
  })

  it('points up next at the first tone on the last tone with repeat', async () => {
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      await result.current.playAt(lastIndex)
      result.current.toggleRepeat()
    })

    expect(result.current.nextIndex).toBe(0)
  })

  it('shows the next tone after next', async () => {
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      await result.current.next()
    })

    expect(result.current.track?.id).toBe('chrome-hearts')
    expect(result.current.queueIndex).toBe(1)
  })

  it('shows that the last change stepped back after previous', async () => {
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      await result.current.next()
      await result.current.previous()
    })

    expect(result.current.trackStep).toBe(TrackStep.Back)
  })

  it('shows shuffle as on after a toggle', async () => {
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      result.current.toggleShuffle()
    })

    expect(result.current.isShuffleOn).toBe(true)
  })

  it('returns only the marks of the current tone', async () => {
    playerState.bookmarks = [
      { id: 'midnight-drive-1', trackId: 'midnight-drive', position: 1, number: 1 },
      { id: 'chrome-hearts-1', trackId: 'chrome-hearts', position: 2, number: 1 },
    ]
    const { result } = await renderHook(() => usePlayer())

    expect(result.current.bookmarks.map((bookmark) => bookmark.id)).toEqual(['midnight-drive-1'])
  })

  it('returns the marks of every tone for the library', async () => {
    playerState.bookmarks = [
      { id: 'midnight-drive-1', trackId: 'midnight-drive', position: 1, number: 1 },
      { id: 'chrome-hearts-1', trackId: 'chrome-hearts', position: 2, number: 1 },
    ]
    const { result } = await renderHook(() => usePlayer())

    expect(result.current.allBookmarks).toHaveLength(2)
  })

  it('plays a list handed over by another screen', async () => {
    const { result } = await renderHook(() => usePlayer())
    const tracks = [result.current.queue[2], result.current.queue[1]]

    await act(async () => {
      await result.current.playQueue(tracks, 1, 'Library')
    })

    expect(result.current.track?.id).toBe('chrome-hearts')
    expect(result.current.queueTitle).toBe('Library')
    expect(result.current.playbackState).toBe(PlaybackState.Playing)
  })

  it('shows which source handed over the list', async () => {
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      await result.current.playQueue([result.current.queue[0]], 0, 'Night Drive', 0, 'night-drive')
    })

    expect(result.current.queueSourceId).toBe('night-drive')
  })

  it('exposes play next, add, remove, and clear', async () => {
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      result.current.playNext(fixtureTracks[2])
    })

    expect(result.current.queue.map((track) => track.id)).toEqual([
      firstId,
      thirdId,
      secondId,
      thirdId,
    ])

    await act(async () => {
      result.current.addToQueue(fixtureTracks[1])
    })

    expect(result.current.queue.map((track) => track.id)).toEqual([
      firstId,
      thirdId,
      secondId,
      thirdId,
      secondId,
    ])

    await act(async () => {
      result.current.removeFromQueue([2])
    })

    expect(result.current.queue.map((track) => track.id)).toEqual([
      firstId,
      thirdId,
      thirdId,
      secondId,
    ])
    expect(result.current.queueIndex).toBe(0)

    await act(async () => {
      result.current.clearQueue()
    })

    expect(result.current.queue.map((track) => track.id)).toEqual([firstId])
    expect(result.current.track?.id).toBe(firstId)
  })

  it('shows a new mark at the current position', async () => {
    playerState.position = 3
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      result.current.addBookmark()
    })

    expect(result.current.bookmarks.map((bookmark) => bookmark.position)).toEqual([3])
  })

  it('removes a mark', async () => {
    playerState.position = 3
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      result.current.addBookmark()
    })

    const markId = result.current.bookmarks[0]?.id ?? ''

    await act(async () => {
      result.current.removeBookmark(markId)
    })

    expect(result.current.bookmarks).toEqual([])
  })
})
