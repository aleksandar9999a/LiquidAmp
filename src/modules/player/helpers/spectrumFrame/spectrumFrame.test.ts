// Helpers
import { nextSpectrumFrame, silence, spectrumFrameMs } from './spectrumFrame'


const barCount = 16
const sampleRate = 48000
const fullBand = 255
const oneSecond = 1000
const tenSeconds = 10000

function frames(duration: number) {
  return Math.floor(duration / spectrumFrameMs)
}

function step(
  levels: number[],
  peaks: number[],
  bins: Uint8Array,
  rate: number,
  isActive: boolean,
  count: number,
) {
  let currentLevels = levels
  let currentPeaks = peaks

  for (let frame = 0; frame < count; frame += 1) {
    const next = nextSpectrumFrame(currentLevels, currentPeaks, bins, rate, isActive)

    currentLevels = next.levels
    currentPeaks = next.peaks
  }

  return { levels: currentLevels, peaks: currentPeaks }
}

describe('spectrumFrame', () => {
  it('starts from silence', () => {
    const levels = silence(barCount)

    expect(levels).toHaveLength(barCount)
    expect(levels.every((level) => level === 0)).toBe(true)
  })

  it('raises the bars from the frequencies while playing', () => {
    const bins = new Uint8Array(512).fill(fullBand)
    const next = step(
      silence(barCount),
      silence(barCount),
      bins,
      sampleRate,
      true,
      frames(oneSecond),
    )

    expect(next.levels.some((level) => level > 0)).toBe(true)
  })

  it('keeps every bar between silence and full', () => {
    const bins = new Uint8Array(512).fill(fullBand)
    const next = step(
      silence(barCount),
      silence(barCount),
      bins,
      sampleRate,
      true,
      frames(oneSecond),
    )

    expect(next.levels.every((level) => level >= 0 && level <= 1)).toBe(true)
  })

  it('holds each peak at or above its bar', () => {
    const bins = new Uint8Array(512).fill(fullBand)
    const next = step(
      silence(barCount),
      silence(barCount),
      bins,
      sampleRate,
      true,
      frames(oneSecond),
    )

    expect(next.peaks.every((peak, index) => peak >= (next.levels[index] ?? 0))).toBe(true)
  })

  it('lets the bars and peaks fall to silence when playback stops', () => {
    const bins = new Uint8Array(512).fill(fullBand)
    const raised = step(
      silence(barCount),
      silence(barCount),
      bins,
      sampleRate,
      true,
      frames(oneSecond),
    )
    const fallen = step(raised.levels, raised.peaks, bins, 0, false, frames(tenSeconds))

    expect(fallen.levels.every((level) => level === 0)).toBe(true)
    expect(fallen.peaks.every((peak) => peak === 0)).toBe(true)
  })
})
