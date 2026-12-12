// Third-Party Libs
import { renderHook } from '@testing-library/react-native'

// Hooks
import { useLibrary } from './useLibrary'


describe('useLibrary', () => {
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
})
