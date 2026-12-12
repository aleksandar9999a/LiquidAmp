// React
import { useState } from 'react'
import { AccessibilityActionEvent, GestureResponderEvent, LayoutChangeEvent, StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// UI
import { GlassSurfaceView } from '../GlassSurfaceView/GlassSurfaceView'

// Third-Party Libs
import { LinearGradient } from 'expo-linear-gradient'
import { Polygon, Svg } from 'react-native-svg'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


const accessibilityStep = 0.05
const percent = 100
const fillStart = { x: 0, y: 0.5 }
const fillEnd = { x: 1, y: 0.5 }
const flagWidth = 9
const flagHeight = 11
const flagLift = 13
const flagPoints = '0,0 9,0 9,11 4.5,8 0,11'
const centerMarkOverhang = 3
const accessibilityActions = [{ name: 'increment' }, { name: 'decrement' }]

const metricsBySize = {
  seek: {
    grooveHeight: 8,
    hitHeight: 32,
    thumbHeight: 20,
    thumbWidth: 30,
  },
  mix: {
    grooveHeight: 6,
    hitHeight: 28,
    thumbHeight: 16,
    thumbWidth: 22,
  },
} as const

type SliderSize = keyof typeof metricsBySize

type SliderViewProps = {
  accessibilityLabel: string
  fillColors: readonly [string, string, ...string[]]
  value: number
  fillLocations?: readonly [number, number, ...number[]]
  fillMode?: 'stretch' | 'fixed'
  hasCenterMark?: boolean
  marks?: number[]
  onChange?: (value: number) => void
  onRelease?: (value: number) => void
  size?: SliderSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

const clampRatio = (ratio: number) => {
  return Math.min(1, Math.max(0, ratio))
}

export function SliderView({ accessibilityLabel, disabled, fillColors, fillLocations, fillMode = 'stretch', hasCenterMark = false, marks = [], onChange, onRelease, size = 'seek', style, value }: SliderViewProps) {
  const theme = useTheme()
  const [width, setWidth] = useState(0)
  const [dragValue, setDragValue] = useState<number | null>(null)
  const metrics = metricsBySize[size]
  const ratio = clampRatio(dragValue ?? value)
  const isInteractive = disabled !== true && width > 0
  const grooveTop = (metrics.hitHeight - metrics.grooveHeight) / 2
  const centerMarkHeight = metrics.grooveHeight + centerMarkOverhang * 2

  const ratioAt = (event: GestureResponderEvent) => {
    return clampRatio(event.nativeEvent.locationX / width)
  }

  function handleLayout(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function handleShouldRespond() {
    return isInteractive
  }

  function handleTerminationRequest() {
    return false
  }

  function handleMove(event: GestureResponderEvent) {
    const next = ratioAt(event)

    setDragValue(next)
    onChange?.(next)
  }

  function handleRelease(event: GestureResponderEvent) {
    const next = ratioAt(event)

    setDragValue(null)
    onRelease?.(next)
  }

  function handleTerminate() {
    setDragValue(null)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    const step = event.nativeEvent.actionName === 'increment' ? accessibilityStep : -accessibilityStep

    onRelease?.(clampRatio(value + step))
  }

  return (
    <View
      accessibilityActions={accessibilityActions}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="adjustable"
      accessibilityState={{ disabled }}
      accessibilityValue={{ max: percent, min: 0, now: Math.round(ratio * percent) }}
      onAccessibilityAction={handleAccessibilityAction}
      onLayout={handleLayout}
      onMoveShouldSetResponder={handleShouldRespond}
      onResponderGrant={handleMove}
      onResponderMove={handleMove}
      onResponderRelease={handleRelease}
      onResponderTerminate={handleTerminate}
      onResponderTerminationRequest={handleTerminationRequest}
      onStartShouldSetResponder={handleShouldRespond}
      style={[{ height: metrics.hitHeight }, style]}
    >
      <View
        pointerEvents="none"
        style={[
          styles.groove,
          {
            backgroundColor: theme.color.groove,
            borderBottomColor: theme.color.grooveEdge,
            borderRadius: metrics.grooveHeight / 2,
            height: metrics.grooveHeight,
            top: grooveTop,
          },
        ]}
      >
        <View style={[styles.fill, { width: `${ratio * percent}%` }]}>
          <LinearGradient
            colors={fillColors}
            end={fillEnd}
            locations={fillLocations}
            start={fillStart}
            style={[styles.gradient, fillMode === 'fixed' ? { width } : styles.stretch]}
          />
        </View>
      </View>

      {hasCenterMark
        ? (
          <View
            pointerEvents="none"
            style={[
              styles.centerMark,
              {
                height: centerMarkHeight,
                left: width / 2,
                top: grooveTop - centerMarkOverhang,
              },
            ]}
          />
        )
        : null
      }

      {marks.map((mark, index) => (
        <Svg
          key={`${mark}-${index}`}
          height={flagHeight}
          pointerEvents="none"
          style={[
            styles.flag,
            {
              left: mark * width - flagWidth / 2,
              shadowColor: theme.color.amber,
              top: grooveTop - flagLift,
            },
          ]}
          viewBox={`0 0 ${flagWidth} ${flagHeight}`}
          width={flagWidth}
        >
          <Polygon fill={theme.color.amber} points={flagPoints} />
        </Svg>
      ))}

      <View
        pointerEvents="none"
        style={[
          styles.thumb,
          {
            height: metrics.thumbHeight,
            left: ratio * width - metrics.thumbWidth / 2,
            top: (metrics.hitHeight - metrics.thumbHeight) / 2,
            width: metrics.thumbWidth,
          },
        ]}
      >
        <GlassSurfaceView style={[styles.thumbGlass, { borderRadius: metrics.thumbHeight / 2 }]} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  centerMark: {
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    position: 'absolute',
    width: 1,
  },
  fill: {
    bottom: 0,
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
    top: 0,
  },
  flag: {
    position: 'absolute',
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 0.6,
    shadowRadius: 4,
  },
  gradient: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    top: 0,
  },
  groove: {
    borderBottomWidth: 1,
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
    right: 0,
  },
  stretch: {
    right: 0,
  },
  thumb: {
    position: 'absolute',
  },
  thumbGlass: {
    flex: 1,
  },
})
