// React
import { useEffect, useState } from 'react'

// Third-Party Libs
import { useSharedValue } from 'react-native-reanimated'


const frameMs = 66
const millisecondsPerSecond = 1000
const levelFall = 0.06
const peakFall = 0.012
const minSpeed = 1.6
const speedRange = 4.2
const fullTurn = Math.PI * 2
const bassEnergy = 0.9
const trebleDrop = 0.45
const waveFloor = 0.4
const waveReach = 0.5
const kickRate = 4.4
const kickSharpness = 8
const kickReach = 0.35
const noiseReach = 0.08

type BarSeed = {
  phase: number
  speed: number
}

type Spectrum = {
  levels: number[]
  peaks: number[]
}

const silence = (count: number) => {
  return Array.from({ length: count }, () => 0)
}

const seedBars = (count: number): BarSeed[] => {
  return Array.from({ length: count }, () => {
    return { phase: Math.random() * fullTurn, speed: minSpeed + Math.random() * speedRange }
  })
}

const energyAt = (seed: BarSeed, position: number, seconds: number) => {
  const wave = 0.5 + 0.5 * Math.sin(seconds * seed.speed + seed.phase)
  const kick = Math.pow(Math.max(0, Math.sin(seconds * kickRate)), kickSharpness)

  return (bassEnergy - position * trebleDrop) * (waveFloor + wave * waveReach) + kick * (1 - position) * kickReach + Math.random() * noiseReach
}

const isSilent = (spectrum: Spectrum) => {
  return spectrum.levels.every((level) => level === 0) && spectrum.peaks.every((peak) => peak === 0)
}

export function useSpectrum(barCount: number, isActive: boolean) {
  const [seeds] = useState(() => seedBars(barCount))
  const levels = useSharedValue(silence(barCount))
  const peaks = useSharedValue(silence(barCount))

  useEffect(() => {
    const timer = setInterval(() => {
      const seconds = Date.now() / millisecondsPerSecond
      const current = { levels: levels.value, peaks: peaks.value }

      if (!isActive && isSilent(current)) {
        return
      }

      const nextLevels = current.levels.map((level, index) => {
        const position = barCount > 1 ? index / (barCount - 1) : 0
        const target = isActive ? Math.min(1, energyAt(seeds[index], position, seconds)) : 0

        return target > level ? target : Math.max(target, level - levelFall)
      })
      const nextPeaks = current.peaks.map((peak, index) => {
        return Math.max(nextLevels[index], peak - peakFall, 0)
      })

      levels.value = nextLevels
      peaks.value = nextPeaks
    }, frameMs)

    return () => {
      clearInterval(timer)
    }
  }, [barCount, isActive, levels, peaks, seeds])

  return { levels, peaks }
}
