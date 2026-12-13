// Services
import { libraryState } from '../../../domain/services/libraryService/libraryService'

// Types
import { BookmarkFilter } from '../../../domain/types/bookmarkFilter/bookmarkFilter'

// Third-Party Libs
import { renderHook } from '@testing-library/react-native'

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


describe('useLibrary', () => {
  afterEach(() => {
    libraryState.localSongs = []
    libraryState.isScanning = false
  })

  it('returns the songs from A to Z', async () => {
    const { result } = await renderHook(() => useLibrary())

    expect(result.current.songs[0].title).toBe('Afterglow')
  })

  it('returns the recently added albums newest first', async () => {
    const { result } = await renderHook(() => useLibrary())

    expect(result.current.recentAlbums[0].title).toBe('Harbor Lights')
  })

  it('returns every artist once', async () => {
    const { result } = await renderHook(() => useLibrary())

    expect(result.current.artists).toHaveLength(9)
  })

  it('returns the songs of an album', async () => {
    const { result } = await renderHook(() => useLibrary())

    expect(result.current.songsOfAlbum('Ultraviolet').map((song) => song.id)).toEqual(['chrome-hearts', 'sunset-protocol'])
  })

  it('returns the songs of an artist', async () => {
    const { result } = await renderHook(() => useLibrary())

    expect(result.current.songsOfArtist('Kilowatt Kids')).toHaveLength(2)
  })

  it('marks a bookmark on the current song as live', async () => {
    const { result } = await renderHook(() => useLibrary())
    const pads = result.current.bookmarkPads([{ id: 'mark-1', trackId: 'afterglow', position: 4, number: 1, createdAt: 1 }], result.current.songs, 'afterglow', BookmarkFilter.All)

    expect(pads[0]?.isLive).toBe(true)
  })

  it('finds a song by its title', async () => {
    const { result } = await renderHook(() => useLibrary())
    const found = result.current.searchLibrary('Afterglow', result.current.songs, result.current.albums, [], 'Mark')

    expect(found.songs.map((hit) => hit.song.id)).toContain('afterglow')
  })

  it('returns demo and local songs together', async () => {
    libraryState.localSongs = [{
      id: 'Album/Zed.mp3',
      title: 'Zed',
      artist: 'Ada',
      uri: 'document/Album/Zed.mp3',
      duration: 4,
      addedAt: 1,
    }]
    const { result } = await renderHook(() => useLibrary())

    expect(result.current.songs).toHaveLength(18)
    expect(result.current.songs[0]?.title).toBe('Afterglow')
    expect(result.current.songs.some((song) => song.title === 'Zed')).toBe(true)
  })

  it('reports a running scan', async () => {
    libraryState.isScanning = true
    const { result } = await renderHook(() => useLibrary())

    expect(result.current.isScanning).toBe(true)
  })
})
