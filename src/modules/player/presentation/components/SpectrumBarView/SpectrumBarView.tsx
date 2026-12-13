// React
import { StyleSheet, View } from 'react-native'

// Third-Party Libs
import Animated, { SharedValue, useAnimatedStyle } from 'react-native-reanimated'


const peakThreshold = 0.02
const peakHeight = 1.5
const peakColor = 'rgba(235, 240, 255, 0.85)'
const ghostColor = 'rgba(60, 255, 107, 0.06)'
const meterStops = [0, 0.55, 0.8, 1]
const patternInset = 1

type LedFrame = {
  top: number
  height: number
  color: string
}

type SpectrumBarViewProps = {
  block: number
  blockStep: number
  gap: number
  height: number
  index: number
  levels: SharedValue<number[]>
  meterColors: string[]
  peaks: SharedValue<number[]>
  width: number
}

const byteAt = (color: string, start: number) => {
  return Number.parseInt(color.slice(start, start + 2), 16)
}

const mix = (from: string, to: string, amount: number) => {
  const red = Math.round(byteAt(from, 1) + (byteAt(to, 1) - byteAt(from, 1)) * amount)
  const green = Math.round(byteAt(from, 3) + (byteAt(to, 3) - byteAt(from, 3)) * amount)
  const blue = Math.round(byteAt(from, 5) + (byteAt(to, 5) - byteAt(from, 5)) * amount)

  return `rgb(${red}, ${green}, ${blue})`
}

const colorAt = (colors: string[], fraction: number) => {
  const clamped = Math.min(1, Math.max(0, fraction))
  let stopIndex = 0

  while (stopIndex < meterStops.length - 2 && clamped > meterStops[stopIndex + 1]) {
    stopIndex += 1
  }

  const start = meterStops[stopIndex]
  const end = meterStops[stopIndex + 1]
  const span = end - start
  const amount = span === 0 ? 0 : (clamped - start) / span

  return mix(colors[stopIndex], colors[stopIndex + 1], amount)
}

const ledFrames = (viewHeight: number, block: number, blockStep: number, colors: string[]) => {
  const frames: LedFrame[] = []
  let tile = viewHeight % blockStep

  while (tile > 0) {
    tile -= blockStep
  }

  for (; tile < viewHeight; tile += blockStep) {
    const top = tile + patternInset
    const bottom = Math.min(viewHeight, top + block)

    if (top >= viewHeight || bottom <= 0) {
      continue
    }

    const clippedTop = Math.max(0, top)
    const height = bottom - clippedTop
    const fraction = 1 - (clippedTop + height / 2) / viewHeight

    frames.push({ top: clippedTop, height, color: colorAt(colors, fraction) })
  }

  return frames
}

export function SpectrumBarView({ block, blockStep, gap, height, index, levels, meterColors, peaks, width }: SpectrumBarViewProps) {
  const frames = ledFrames(height, block, blockStep, meterColors)
  const clipStyle = useAnimatedStyle(() => {
    const level = levels.value[index] ?? 0

    return { height: level * height }
  })
  const peakStyle = useAnimatedStyle(() => {
    const peak = peaks.value[index] ?? 0

    return {
      bottom: peak * height,
      opacity: peak > peakThreshold ? 1 : 0,
    }
  })

  return (
    <View style={[styles.bar, { height, left: index * (width + gap), width }]}>
      {frames.map((frame) => (
        <View
          key={`ghost${frame.top}`}
          style={[
            styles.segment,
            {
              backgroundColor: ghostColor,
              height: frame.height,
              top: frame.top,
            },
          ]}
        />
      ))}

      <Animated.View style={[styles.clip, clipStyle]}>
        <View style={[styles.column, { height }]}>
          {frames.map((frame) => (
            <View
              key={`lit${frame.top}`}
              style={[
                styles.segment,
                {
                  backgroundColor: frame.color,
                  height: frame.height,
                  top: frame.top,
                },
              ]}
            />
          ))}
        </View>
      </Animated.View>

      <Animated.View style={[styles.peak, peakStyle]} />
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    bottom: 0,
    position: 'absolute',
  },
  clip: {
    bottom: 0,
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
    right: 0,
  },
  column: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  peak: {
    backgroundColor: peakColor,
    height: peakHeight,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  segment: {
    left: 0,
    position: 'absolute',
    right: 0,
  },
})
