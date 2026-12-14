// React
import { useEffect, useRef, useState } from 'react'

// Modules
import { nativeValue } from '@/core'

// Helpers
import { frequencyBinCount, isSilent, nextSpectrumFrame, silence, spectrumFrameMs } from '../../../helpers/spectrumFrame/spectrumFrame'

// Services
import { readFrequencyBands } from '../../../domain/services/playerService/playerService'


export function useSpectrumMeter(barCount: number, isActive: boolean, isFocused: boolean) {
  const [levels] = useState(() => silence(barCount).map(() => nativeValue(0)))
  const [peaks] = useState(() => silence(barCount).map(() => nativeValue(0)))
  const levelNumbers = useRef(silence(barCount))
  const peakNumbers = useRef(silence(barCount))

  useEffect(() => {
    if (!isFocused) {
      return
    }

    const bins = new Uint8Array(frequencyBinCount)
    const timer = setInterval(() => {
      const currentLevels = levelNumbers.current
      const currentPeaks = peakNumbers.current

      if (!isActive && isSilent(currentLevels, currentPeaks)) {
        return
      }

      const sampleRate = isActive ? readFrequencyBands(bins) : 0
      const next = nextSpectrumFrame(currentLevels, currentPeaks, bins, sampleRate, isActive)

      levelNumbers.current = next.levels
      peakNumbers.current = next.peaks

      for (let index = 0; index < levels.length; index += 1) {
        levels[index]?.setValue(next.levels[index] ?? 0)
        peaks[index]?.setValue(next.peaks[index] ?? 0)
      }
    }, spectrumFrameMs)

    return () => {
      clearInterval(timer)
    }
  }, [isActive, isFocused, levels, peaks])

  return { levels, peaks }
}
