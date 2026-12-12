// Types
import { WallName } from '../../../domain/types/wallName/wallName'

// Third-Party Libs
import { renderHook } from '@testing-library/react-native'

// Hooks
import { useWall } from './useWall'


describe('useWall', () => {
  it('returns the playlists wall', async () => {
    const { result } = await renderHook(() => useWall(WallName.Playlists))

    expect(result.current.base).toBe('#09080F')
  })
})
