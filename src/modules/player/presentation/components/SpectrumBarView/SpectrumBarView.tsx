// React
import { useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'


const peakThreshold = 0.02
const peakHeight = 1.5
const peakColor = 'rgba(235, 240, 255, 0.85)'
const ghostOpacity = 0.18

type SpectrumBarViewProps = {
  color: string
  gap: number
  height: number
  index: number
  level: Animated.Value
  peak: Animated.Value
  width: number
}

function levelMotion(level: Animated.Value, height: number) {
  return {
    transform: [
      {
        translateY: level.interpolate({
          inputRange: [0, 1],
          outputRange: [height / 2, 0],
        }),
      },
      { scaleY: level },
    ],
  }
}

function peakMotion(peak: Animated.Value, height: number) {
  return {
    opacity: peak.interpolate({
      extrapolate: 'clamp',
      inputRange: [0, peakThreshold, 1],
      outputRange: [0, 1, 1],
    }),
    transform: [
      {
        translateY: peak.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -height],
        }),
      },
    ],
  }
}

export function SpectrumBarView({ color, gap, height, index, level, peak, width }: SpectrumBarViewProps) {
  // Scale stays on the compositor. A clipping window dirties the whole screen on Android.
  const [levelStyle, setLevelStyle] = useState(() => {
    return { height, style: levelMotion(level, height) }
  })
  const [peakStyle, setPeakStyle] = useState(() => {
    return { height, style: peakMotion(peak, height) }
  })

  if (levelStyle.height !== height) {
    setLevelStyle({ height, style: levelMotion(level, height) })
    setPeakStyle({ height, style: peakMotion(peak, height) })
  }

  return (
    <View pointerEvents="none" style={[styles.bar, { height, left: index * (width + gap), width }]}>
      <View style={[styles.fill, styles.ghost, { backgroundColor: color }]} />

      <Animated.View style={[styles.fill, { backgroundColor: color }, levelStyle.style]} />

      <Animated.View style={[styles.peak, peakStyle.style]} />
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    bottom: 0,
    position: 'absolute',
  },
  fill: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  ghost: {
    opacity: ghostOpacity,
  },
  peak: {
    backgroundColor: peakColor,
    bottom: 0,
    height: peakHeight,
    left: 0,
    position: 'absolute',
    right: 0,
  },
})
