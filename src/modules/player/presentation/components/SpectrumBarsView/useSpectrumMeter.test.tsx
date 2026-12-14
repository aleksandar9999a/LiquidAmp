// Services
import { readFrequencyBands } from '../../../domain/services/playerService/playerService'

// Third-Party Libs
import { act, renderHook } from '@testing-library/react-native'

// Hooks
import { useSpectrumMeter } from './useSpectrumMeter'


jest.mock('../../../domain/services/playerService/playerService', () => {
  return {
    readFrequencyBands: jest.fn(() => 48000),
  }
})


const barCount = 16
const oneSecond = 1000

type SpectrumProps = {
  isActive: boolean
  isFocused: boolean
}

function useSpectrumUnderTest({ isActive, isFocused }: SpectrumProps) {
  return useSpectrumMeter(barCount, isActive, isFocused)
}

describe('useSpectrumMeter', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.mocked(readFrequencyBands).mockClear()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('starts one level and one peak for every bar', async () => {
    const { result } = await renderHook(useSpectrumUnderTest, {
      initialProps: { isActive: false, isFocused: true },
    })

    expect(result.current.levels).toHaveLength(barCount)
    expect(result.current.peaks).toHaveLength(barCount)
  })

  it('reads frequencies while the meter is playing on screen', async () => {
    await renderHook(useSpectrumUnderTest, { initialProps: { isActive: true, isFocused: true } })

    await act(async () => {
      jest.advanceTimersByTime(oneSecond)
    })

    expect(readFrequencyBands).toHaveBeenCalled()
  })

  it('leaves the analyser alone while the screen is not focused', async () => {
    await renderHook(useSpectrumUnderTest, { initialProps: { isActive: true, isFocused: false } })

    await act(async () => {
      jest.advanceTimersByTime(oneSecond)
    })

    expect(readFrequencyBands).not.toHaveBeenCalled()
  })

  it('leaves the analyser alone when playback is stopped and the meter is silent', async () => {
    await renderHook(useSpectrumUnderTest, { initialProps: { isActive: false, isFocused: true } })

    await act(async () => {
      jest.advanceTimersByTime(oneSecond)
    })

    expect(readFrequencyBands).not.toHaveBeenCalled()
  })
})
