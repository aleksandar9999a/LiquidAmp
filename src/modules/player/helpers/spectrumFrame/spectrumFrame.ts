const levelFall = 0.06
const peakFall = 0.012
const minFrequency = 40
const maxFrequency = 16000
const byteScale = 255

export const spectrumFrameMs = 32
export const frequencyBinCount = 512

export function silence(count: number) {
  return Array.from({ length: count }, () => 0)
}

export function isSilent(levels: number[], peaks: number[]) {
  return levels.every((level) => level === 0) && peaks.every((peak) => peak === 0)
}

function bandLevel(bins: Uint8Array, index: number, count: number, sampleRate: number) {
  if (sampleRate <= 0 || bins.length === 0 || count <= 0) {
    return 0
  }

  const nyquist = sampleRate / 2
  const high = Math.min(maxFrequency, nyquist)
  const low = Math.min(minFrequency, high)
  const start = low * Math.pow(high / low, index / count)
  const end = low * Math.pow(high / low, (index + 1) / count)
  const hzPerBin = nyquist / bins.length
  let first = Math.floor(start / hzPerBin)
  let last = Math.ceil(end / hzPerBin)

  if (first < 0) {
    first = 0
  }

  if (last <= first) {
    last = first + 1
  }

  if (last > bins.length) {
    last = bins.length
  }

  let peak = 0

  for (let bin = first; bin < last; bin += 1) {
    const level = bins[bin] ?? 0

    if (level > peak) {
      peak = level
    }
  }

  return Math.min(1, peak / byteScale)
}

export function nextSpectrumFrame(levels: number[], peaks: number[], bins: Uint8Array, sampleRate: number, isActive: boolean) {
  const barCount = levels.length
  const nextLevels = levels.map((level, index) => {
    const target = isActive ? bandLevel(bins, index, barCount, sampleRate) : 0

    return target > level ? target : Math.max(target, level - levelFall)
  })
  const nextPeaks = peaks.map((peak, index) => {
    return Math.max(nextLevels[index] ?? 0, peak - peakFall, 0)
  })

  return { levels: nextLevels, peaks: nextPeaks }
}
