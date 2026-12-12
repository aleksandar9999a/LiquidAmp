// React
import { AccessibilityInfo } from 'react-native'

// Third-Party Libs
import { act, renderHook } from '@testing-library/react-native'

// Hooks
import { useMotion } from './useMotion'


describe('useMotion', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('moves content when Reduce Motion is off', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)

    const { result } = await renderHook(() => useMotion())

    await act(async () => {
      await Promise.resolve()
    })

    expect(result.current.entranceShift).toBe(8)
  })

  it('only fades content when Reduce Motion is on', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)

    const { result } = await renderHook(() => useMotion())

    await act(async () => {
      await Promise.resolve()
    })

    expect(result.current.entranceShift).toBe(0)
    expect(result.current.expandScale).toBe(1)
  })
})
