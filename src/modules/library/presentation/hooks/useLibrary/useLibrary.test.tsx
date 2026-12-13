// Modules
import { Track } from '@/core'

// Services
import { libraryState } from '../../../domain/services/libraryService/libraryService'

// Third-Party Libs
import { act, renderHook } from '@testing-library/react-native'

// Hooks
import { useLibrary } from './useLibrary'


jest.mock('expo-audio', () => {
  const mock = jest.requireActual('../../../../player/domain/services/playerService/playerServiceMock')

  return mock.expoAudioModule()
})

jest.mock('react-native-reanimated', () => {
  const mock = jest.requireActual('../../../../player/data/dataSources/bookmarksDataSource/reanimatedMock')

  return mock.reanimatedModule()
})

const alpha: Track = {
  id: 'alpha',
  title: 'Alpha',
  artist: 'Ada',
  album: 'First',
  uri: 'file:///alpha.mp3',
  duration: 4,
  addedAt: 9,
  year: 2024,
}

const bravo: Track = {
  id: 'bravo',
  title: 'Bravo',
  artist: 'Ada',
  album: 'Second',
  uri: 'file:///bravo.mp3',
  duration: 3,
  addedAt: 2,
}

describe('useLibrary', () => {
  afterEach(() => {
    libraryState.songs = []
    libraryState.isScanning = false
    libraryState.folderUri = undefined
  })

  it('starts with no songs', async () => {
    const { result } = await renderHook(() => useLibrary())

    expect(result.current.songs).toEqual([])
    expect(result.current.albums).toEqual([])
    expect(result.current.recentAlbums).toEqual([])
    expect(result.current.artists).toEqual([])
  })

  it('returns the songs from A to Z', async () => {
    libraryState.songs = [bravo, alpha]
    const { result } = await renderHook(() => useLibrary())

    expect(result.current.songs.map((song) => song.title)).toEqual(['Alpha', 'Bravo'])
  })

  it('puts the newest song first after the order changes', async () => {
    libraryState.songs = [bravo, alpha]
    const { result } = await renderHook(() => useLibrary())

    await act(async () => {
      result.current.toggleSongOrder()
    })

    expect(result.current.isNewest).toBe(true)
    expect(result.current.songs.map((song) => song.id)).toEqual(['alpha', 'bravo'])
  })

  it('returns to A to Z when the order changes again', async () => {
    libraryState.songs = [bravo, alpha]
    const { result } = await renderHook(() => useLibrary())

    await act(async () => {
      result.current.toggleSongOrder()
      result.current.toggleSongOrder()
    })

    expect(result.current.isNewest).toBe(false)
    expect(result.current.songs.map((song) => song.title)).toEqual(['Alpha', 'Bravo'])
  })

  it('builds albums from the songs', async () => {
    libraryState.songs = [bravo, alpha]
    const { result } = await renderHook(() => useLibrary())

    expect(result.current.albums.map((album) => album.title)).toEqual(['First', 'Second'])
    expect(result.current.recentAlbums[0]?.title).toBe('First')
    expect(result.current.songsOfAlbum('First').map((song) => song.id)).toEqual(['alpha'])
  })

  it('reports a running scan', async () => {
    libraryState.isScanning = true
    const { result } = await renderHook(() => useLibrary())

    expect(result.current.isScanning).toBe(true)
  })
})
