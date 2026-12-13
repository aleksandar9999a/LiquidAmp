// React
import { useRef } from 'react'

// Third-Party Libs
import { act, renderHook } from '@testing-library/react-native'

// Hooks
import { useSpectrum } from './useSpectrum'


const mockUseRef = useRef

jest.mock('react-native-reanimated', () => {
  return {
    useSharedValue(initial: number[]) {
      const box = mockUseRef({ value: initial })

      return box.current
    },
  }
})


const barCount = 16
const oneSecond = 1000
const tenSeconds = 10000

type SpectrumProps = {
  isActive: boolean
}

function useSpectrumUnderTest({ isActive }: SpectrumProps) {
  return useSpectrum(barCount, isActive)
}

describe('useSpectrum', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('starts with every bar silent', async () => {
    const { result } = await renderHook(useSpectrumUnderTest, { initialProps: { isActive: false } })

    expect(result.current.levels.value).toHaveLength(barCount)
    expect(result.current.levels.value.every((level) => level === 0)).toBe(true)
  })

  it('raises the bars while playing', async () => {
    const { result } = await renderHook(useSpectrumUnderTest, { initialProps: { isActive: true } })

    await act(async () => {
      jest.advanceTimersByTime(oneSecond)
    })

    expect(result.current.levels.value.some((level) => level > 0)).toBe(true)
  })

  it('keeps every bar between silence and full', async () => {
    const { result } = await renderHook(useSpectrumUnderTest, { initialProps: { isActive: true } })

    await act(async () => {
      jest.advanceTimersByTime(oneSecond)
    })

    expect(result.current.levels.value.every((level) => level >= 0 && level <= 1)).toBe(true)
  })

  it('holds each peak at or above its bar', async () => {
    const { result } = await renderHook(useSpectrumUnderTest, { initialProps: { isActive: true } })

    await act(async () => {
      jest.advanceTimersByTime(oneSecond)
    })

    expect(result.current.peaks.value.every((peak, index) => peak >= result.current.levels.value[index])).toBe(true)
  })

  it('lets the bars and peaks fall to silence when playback stops', async () => {
    const { rerender, result } = await renderHook(useSpectrumUnderTest, { initialProps: { isActive: true } })

    await act(async () => {
      jest.advanceTimersByTime(oneSecond)
    })

    await rerender({ isActive: false })

    await act(async () => {
      jest.advanceTimersByTime(tenSeconds)
    })

    expect(result.current.levels.value.every((level) => level === 0)).toBe(true)
    expect(result.current.peaks.value.every((peak) => peak === 0)).toBe(true)
  })
})
