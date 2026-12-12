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
})
