// React
import { StyleSheet, View } from 'react-native'

// Modules
import { useTheme } from '@/core'

// UI
import { SpectrumBarView } from '../SpectrumBarView/SpectrumBarView'

// Hooks
import { useSpectrumMeter } from './useSpectrumMeter'


const metricsBySize = {
  deck: {
    gap: 2,
  },
  mini: {
    gap: 1.5,
  },
} as const

const meterStops = [0, 0.55, 0.8, 1]

type SpectrumSize = keyof typeof metricsBySize

type SpectrumBarsViewProps = {
  barCount: number
  height: number
  isActive: boolean
  isFocused: boolean
  width: number
  size?: SpectrumSize
}

function byteAt(color: string, start: number) {
  return Number.parseInt(color.slice(start, start + 2), 16)
}

function mix(from: string, to: string, amount: number) {
  const red = Math.round(byteAt(from, 1) + (byteAt(to, 1) - byteAt(from, 1)) * amount)
  const green = Math.round(byteAt(from, 3) + (byteAt(to, 3) - byteAt(from, 3)) * amount)
  const blue = Math.round(byteAt(from, 5) + (byteAt(to, 5) - byteAt(from, 5)) * amount)

  return `rgb(${red}, ${green}, ${blue})`
}

function colorAt(colors: string[], fraction: number) {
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

export function SpectrumBarsView({ barCount, height, isActive, isFocused, size = 'deck', width }: SpectrumBarsViewProps) {
  const theme = useTheme()
  const metrics = metricsBySize[size]
  const { levels, peaks } = useSpectrumMeter(barCount, isActive, isFocused)
  const barWidth = barCount > 0 ? (width - metrics.gap * (barCount - 1)) / barCount : 0
  const meterColors = [
    theme.color.meterGreen,
    theme.color.meterYellow,
    theme.color.meterOrange,
    theme.color.meterRed,
  ]
  const bars = Array.from({ length: barCount }, (_, index) => index)

  return (
    <View style={[styles.meter, { height, width }]}>
      {bars.map((index) => {
        const level = levels[index]
        const peak = peaks[index]

        if (!level || !peak) {
          return null
        }

        return (
          <SpectrumBarView
            color={colorAt(meterColors, barCount > 1 ? index / (barCount - 1) : 0)}
            gap={metrics.gap}
            height={height}
            index={index}
            key={index}
            level={level}
            peak={peak}
            width={barWidth}
          />
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  meter: {
    position: 'relative',
  },
})
