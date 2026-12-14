// Third-Party Libs
import { renderHook } from '@testing-library/react-native'

// Hooks
import { useMotion } from './useMotion'


describe('useMotion', () => {
  it('keeps the full entrance', async () => {
    const { result } = await renderHook(() => useMotion())

    expect(result.current.entranceShift).toBe(8)
    expect(result.current.expandScale).toBe(0.9)
  })

  it('shares one easing curve', async () => {
    const first = await renderHook(() => useMotion())
    const second = await renderHook(() => useMotion())

    expect(first.result.current.easing).toBe(second.result.current.easing)
  })
})
