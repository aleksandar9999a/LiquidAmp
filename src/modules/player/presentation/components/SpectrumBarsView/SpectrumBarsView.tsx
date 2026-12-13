// React
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

// Modules
import { useTheme } from '@/core'

// UI
import { SpectrumBarView } from '../SpectrumBarView/SpectrumBarView'

// Third-Party Libs
import { SharedValue } from 'react-native-reanimated'


const metricsBySize = {
  deck: {
    block: 3,
    gap: 2,
  },
  mini: {
    block: 2,
    gap: 1.5,
  },
} as const

type SpectrumSize = keyof typeof metricsBySize

type SpectrumBarsViewProps = {
  height: number
  levels: SharedValue<number[]>
  peaks: SharedValue<number[]>
  width: number
  size?: SpectrumSize
}

export function SpectrumBarsView({ height, levels, peaks, size = 'deck', width }: SpectrumBarsViewProps) {
  const theme = useTheme()
  const metrics = metricsBySize[size]
  // The column count is fixed when the spectrum starts, so later frames stay off the React tree.
  const [barCount] = useState(() => levels.value.length)
  const barWidth = barCount > 0 ? (width - metrics.gap * (barCount - 1)) / barCount : 0
  const blockStep = metrics.block + 1
  const meterColors = [theme.color.meterGreen, theme.color.meterYellow, theme.color.meterOrange, theme.color.meterRed]
  const bars = Array.from({ length: barCount }, (_, index) => index)

  return (
    <View style={[styles.meter, { height, width }]}>
      {bars.map((index) => (
        <SpectrumBarView
          block={metrics.block}
          blockStep={blockStep}
          gap={metrics.gap}
          height={height}
          index={index}
          key={index}
          levels={levels}
          meterColors={meterColors}
          peaks={peaks}
          width={barWidth}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  meter: {
    position: 'relative',
  },
})
