// Third-Party Libs
import { renderHook } from '@testing-library/react-native'

// Hooks
import { usePlaylists } from './usePlaylists'


describe('usePlaylists', () => {
  it('returns every playlist', async () => {
    const { result } = await renderHook(() => usePlaylists())

    expect(result.current.playlists).toHaveLength(4)
  })

  it('finds a playlist by id', async () => {
    const { result } = await renderHook(() => usePlaylists())

    expect(result.current.playlistById('focus-loops')?.name).toBe('Focus Loops')
  })

  it('finds nothing for an unknown id', async () => {
    const { result } = await renderHook(() => usePlaylists())

    expect(result.current.playlistById('missing')).toBeUndefined()
  })

  it('returns the length of Focus Loops', async () => {
    const { result } = await renderHook(() => usePlaylists())
    const playlist = result.current.playlistById('focus-loops')

    if (!playlist) {
      throw new Error('Focus Loops is missing')
    }

    expect(result.current.playlistLength(playlist)).toBe(40)
  })

  it('builds four mosaic seeds for Focus Loops', async () => {
    const { result } = await renderHook(() => usePlaylists())
    const playlist = result.current.playlistById('focus-loops')

    if (!playlist) {
      throw new Error('Focus Loops is missing')
    }

    expect(result.current.mosaicSeeds(playlist)).toEqual(['Polar Night', 'Low Orbit', 'Tape Hiss', 'Velvet Rooms'])
  })

  it('counts progress through the current track of Focus Loops', async () => {
    const { result } = await renderHook(() => usePlaylists())
    const playlist = result.current.playlistById('focus-loops')

    if (!playlist) {
      throw new Error('Focus Loops is missing')
    }

    expect(result.current.playlistProgress(playlist, 'signal-fade', 3)).toEqual({
      trackNumber: 3,
      trackCount: 5,
      elapsed: 19,
      total: 40,
    })
  })
})
