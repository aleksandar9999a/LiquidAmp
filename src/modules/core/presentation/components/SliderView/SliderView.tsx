// React
import { useEffect, useState } from 'react'
import { AccessibilityActionEvent, GestureResponderEvent, LayoutChangeEvent, StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// UI
import { GlassSurfaceView } from '../GlassSurfaceView/GlassSurfaceView'

// Assets
import flag from '../../../../../../assets/images/slider-flag.png'

// Third-Party Libs
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import Animated, { Easing, FadeIn, FadeInUp, LayoutAnimationConfig, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'

// Hooks
import { useMotion } from '../../hooks/useMotion/useMotion'
import { useTheme } from '../../hooks/useTheme/useTheme'


const accessibilityStep = 0.05
const percent = 100
const fillStart = { x: 0, y: 0.5 }
const fillEnd = { x: 1, y: 0.5 }
const flagWidth = 9
const flagHeight = 11
const flagLift = 13
const centerMarkOverhang = 3
const accessibilityActions = [{ name: 'increment' }, { name: 'decrement' }]
const holdMs = 160
// A loose spring lets the flag bounce once, like it landed on the groove.
const dropDamping = 9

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
  glideMs?: number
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

export function SliderView({ accessibilityLabel, disabled, fillColors, fillLocations, fillMode = 'stretch', glideMs = 0, hasCenterMark = false, marks = [], onChange, onRelease, size = 'seek', style, value }: SliderViewProps) {
  const theme = useTheme()
  const motion = useMotion()
  const [width, setWidth] = useState(0)
  const [dragValue, setDragValue] = useState<number | null>(null)
  const thumbScale = useSharedValue(1)
  const metrics = metricsBySize[size]
  const ratio = clampRatio(dragValue ?? value)
  const shownRatio = useSharedValue(ratio)
  const isDragging = dragValue !== null
  const isInteractive = disabled !== true && width > 0
  const grooveTop = (metrics.hitHeight - metrics.grooveHeight) / 2
  const centerMarkHeight = metrics.grooveHeight + centerMarkOverhang * 2
  const flagDrop = motion.isReduced
    ? FadeIn.duration(motion.swapMs).reduceMotion(ReduceMotion.Never)
    : FadeInUp.withInitialValues({ translateY: -motion.dropShift }).springify().damping(dropDamping)
  const fillStyle = useAnimatedStyle(() => {
    return {
      width: shownRatio.get() * width,
    }
  })
  const thumbStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: shownRatio.get() * width }, { scale: thumbScale.get() }],
    }
  })

  useEffect(() => {
    // Playback reports its position in steps, so each forward step glides into the next one.
    if (glideMs > 0 && !isDragging && ratio > shownRatio.get()) {
      shownRatio.set(withTiming(ratio, { duration: glideMs, easing: Easing.linear }))

      return
    }

    shownRatio.set(ratio)
  }, [glideMs, isDragging, ratio, shownRatio])

  const ratioAt = (event: GestureResponderEvent) => {
    return clampRatio(event.nativeEvent.locationX / width)
  }

  const releaseThumb = () => {
    thumbScale.set(withTiming(1, { duration: holdMs }))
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

  function handleGrant(event: GestureResponderEvent) {
    thumbScale.set(withTiming(motion.holdScale, { duration: holdMs }))
    handleMove(event)
  }

  function handleRelease(event: GestureResponderEvent) {
    const next = ratioAt(event)

    releaseThumb()
    setDragValue(null)
    onRelease?.(next)
  }

  function handleTerminate() {
    releaseThumb()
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
      onResponderGrant={handleGrant}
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
        <Animated.View style={[styles.fill, fillStyle]}>
          <LinearGradient
            colors={fillColors}
            end={fillEnd}
            locations={fillLocations}
            start={fillStart}
            style={[styles.gradient, fillMode === 'fixed' ? { width } : styles.stretch]}
          />
        </Animated.View>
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

      {width > 0
        ? (
          <LayoutAnimationConfig skipEntering>
            {marks.map((mark) => (
              <Animated.View
                key={`${mark}`}
                entering={flagDrop}
                pointerEvents="none"
                style={[
                  styles.flag,
                  {
                    left: mark * width - flagWidth / 2,
                    shadowColor: theme.color.amber,
                    top: grooveTop - flagLift,
                  },
                ]}
              >
                <Image
                  contentFit="fill"
                  source={flag}
                  style={styles.flagImage}
                  tintColor={theme.color.amber}
                />
              </Animated.View>
            ))}
          </LayoutAnimationConfig>
        )
        : null
      }

      <Animated.View
        pointerEvents="none"
        style={[
          styles.thumb,
          {
            height: metrics.thumbHeight,
            left: -metrics.thumbWidth / 2,
            top: (metrics.hitHeight - metrics.thumbHeight) / 2,
            width: metrics.thumbWidth,
          },
          thumbStyle,
        ]}
      >
        <GlassSurfaceView style={[styles.thumbGlass, { borderRadius: metrics.thumbHeight / 2 }]} />
      </Animated.View>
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
  flagImage: {
    height: flagHeight,
    width: flagWidth,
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
