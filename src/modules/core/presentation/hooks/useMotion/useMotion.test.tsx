// React
import { AccessibilityInfo } from 'react-native'

// Third-Party Libs
import { act, renderHook } from '@testing-library/react-native'

// Hooks
import { useMotion } from './useMotion'


jest.mock('react-native-reanimated', () => {
  function easing(value: number) {
    return value
  }

  return {
    Easing: {
      bezier: () => easing,
    },
  }
})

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

  it('shares one easing curve', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)

    const first = await renderHook(() => useMotion())
    const second = await renderHook(() => useMotion())

    await act(async () => {
      await Promise.resolve()
    })

    expect(first.result.current.easing).toBe(second.result.current.easing)
  })
})
