// Third-Party Libs
import { renderHook } from '@testing-library/react-native'

// Hooks
import { useCoverArt } from './useCoverArt'


describe('useCoverArt', () => {
  it('returns the same cover for one seed', async () => {
    const first = await renderHook(() => useCoverArt('midnight-drive'))
    const second = await renderHook(() => useCoverArt('midnight-drive'))

    expect(second.result.current).toBe(first.result.current)
  })
})
