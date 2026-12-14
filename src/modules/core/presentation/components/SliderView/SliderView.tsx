// React
import { useEffect, useRef, useState } from 'react'
import { AccessibilityActionEvent, Animated, Easing, GestureResponderEvent, LayoutChangeEvent, StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// UI
import { GlassSurfaceView } from '../GlassSurfaceView/GlassSurfaceView'
import { SliderFlagView } from '../SliderFlagView/SliderFlagView'

// Helpers
import { nativeValue } from '../../../helpers/nativeValue/nativeValue'

// Third-Party Libs
import { LinearGradient } from 'expo-linear-gradient'

// Hooks
import { useMotion } from '../../hooks/useMotion/useMotion'
import { useTheme } from '../../hooks/useTheme/useTheme'


const accessibilityStep = 0.05
const percent = 100
const fillStart = { x: 0, y: 0.5 }
const fillEnd = { x: 1, y: 0.5 }
const centerMarkOverhang = 3
const accessibilityActions = [{ name: 'increment' }, { name: 'decrement' }]
const holdMs = 160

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
  onCancel?: () => void
  onChange?: (value: number) => void
  onRelease?: (value: number) => void
  size?: SliderSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

const clampRatio = (ratio: number) => {
  return Math.min(1, Math.max(0, ratio))
}

function acrossFor(ratio: Animated.Value, width: number) {
  return ratio.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width],
  })
}

function anchorFor(ratio: Animated.Value, width: number) {
  return ratio.interpolate({
    inputRange: [0, 1],
    outputRange: [-width / 2, 0],
  })
}

export function SliderView({ accessibilityLabel, disabled, fillColors, fillLocations, fillMode = 'stretch', glideMs = 0, hasCenterMark = false, marks = [], onCancel, onChange, onRelease, size = 'seek', style, value }: SliderViewProps) {
  const theme = useTheme()
  const motion = useMotion()
  const [width, setWidth] = useState(0)
  const [thumbScale] = useState(() => nativeValue(1))
  const metrics = metricsBySize[size]
  const ratio = clampRatio(value)
  const [shownRatio] = useState(() => nativeValue(ratio))
  const shownTarget = useRef(ratio)
  const isDragging = useRef(false)
  const isInteractive = disabled !== true && width > 0
  const isFixed = fillMode === 'fixed'
  const grooveTop = (metrics.hitHeight - metrics.grooveHeight) / 2
  const centerMarkHeight = metrics.grooveHeight + centerMarkOverhang * 2
  const [track, setTrack] = useState(() => {
    return {
      width,
      across: acrossFor(shownRatio, width),
      anchor: anchorFor(shownRatio, width),
    }
  })

  if (track.width !== width) {
    setTrack({
      width,
      across: acrossFor(shownRatio, width),
      anchor: anchorFor(shownRatio, width),
    })
  }

  useEffect(() => {
    if (isDragging.current) {
      return
    }

    // Playback reports its position in steps, so each forward step glides into the next one.
    if (glideMs > 0 && ratio > shownTarget.current) {
      shownTarget.current = ratio

      const animation = Animated.timing(shownRatio, {
        duration: glideMs,
        easing: Easing.linear,
        toValue: ratio,
        useNativeDriver: true,
      })

      animation.start()

      return () => {
        if (isDragging.current) {
          return
        }

        animation.stop()
      }
    }

    shownTarget.current = ratio
    shownRatio.setValue(ratio)
  }, [glideMs, ratio, shownRatio])

  function ratioAt(event: GestureResponderEvent) {
    return clampRatio(event.nativeEvent.locationX / width)
  }

  function releaseThumb() {
    Animated.timing(thumbScale, {
      duration: holdMs,
      toValue: 1,
      useNativeDriver: true,
    }).start()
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

  function showRatio(next: number) {
    shownTarget.current = next
    shownRatio.setValue(next)
  }

  function handleMove(event: GestureResponderEvent) {
    const next = ratioAt(event)

    showRatio(next)
    onChange?.(next)
  }

  function handleGrant(event: GestureResponderEvent) {
    isDragging.current = true
    Animated.timing(thumbScale, {
      duration: holdMs,
      toValue: motion.holdScale,
      useNativeDriver: true,
    }).start()
    handleMove(event)
  }

  function handleRelease(event: GestureResponderEvent) {
    const next = ratioAt(event)

    isDragging.current = false
    showRatio(next)
    releaseThumb()
    onRelease?.(next)
  }

  function handleTerminate() {
    isDragging.current = false
    releaseThumb()
    onCancel?.()
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    const step =
      event.nativeEvent.actionName === 'increment' ? accessibilityStep : -accessibilityStep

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
        {isFixed
          ? (
            <View style={styles.fixedFill}>
              <LinearGradient
                colors={fillColors}
                end={fillEnd}
                locations={fillLocations}
                start={fillStart}
                style={[styles.gradient, { width }]}
              />

              <Animated.View
                style={[
                  styles.cover,
                  {
                    backgroundColor: theme.color.groove,
                    transform: [{ translateX: track.across }],
                  },
                ]}
              />
            </View>
          )
          : (
            <Animated.View style={[styles.stretch, { transform: [{ translateX: track.anchor }], width }]}>
              <Animated.View style={[styles.gradient, { transform: [{ scaleX: shownRatio }] }]}>
                <LinearGradient
                  colors={fillColors}
                  end={fillEnd}
                  locations={fillLocations}
                  start={fillStart}
                  style={styles.gradient}
                />
              </Animated.View>
            </Animated.View>
          )
        }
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
        ? marks.map((mark) => (
            <SliderFlagView grooveTop={grooveTop} key={`${mark}`} mark={mark} trackWidth={width} />
          ))
        : null}

      <Animated.View
        pointerEvents="none"
        style={[
          styles.thumb,
          {
            height: metrics.thumbHeight,
            left: -metrics.thumbWidth / 2,
            top: (metrics.hitHeight - metrics.thumbHeight) / 2,
            transform: [{ translateX: track.across }],
            width: metrics.thumbWidth,
          },
        ]}
      >
        <Animated.View style={[styles.thumbGlass, { transform: [{ scale: thumbScale }] }]}>
          <GlassSurfaceView style={[styles.thumbGlass, { borderRadius: metrics.thumbHeight / 2 }]} />
        </Animated.View>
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
  cover: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  fixedFill: {
    bottom: 0,
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
    right: 0,
    top: 0,
  },
  gradient: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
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
    bottom: 0,
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
    top: 0,
  },
  thumb: {
    position: 'absolute',
  },
  thumbGlass: {
    flex: 1,
  },
})
