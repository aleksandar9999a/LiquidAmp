// React
import { useEffect, useState } from 'react'
import { LayoutChangeEvent, StyleSheet, View } from 'react-native'

// Services
import { motionCurve } from '../../../domain/services/themeService/themeService'

// Third-Party Libs
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'

// Hooks
import { useMotion } from '../../hooks/useMotion/useMotion'


const slideEasing = Easing.bezier(motionCurve[0], motionCurve[1], motionCurve[2], motionCurve[3])

type SegmentIndicatorViewProps = {
  count: number
  index: number
}

export function SegmentIndicatorView({ count, index }: SegmentIndicatorViewProps) {
  const motion = useMotion()
  const [width, setWidth] = useState(0)
  const position = useSharedValue(index)
  const segmentWidth = count > 0 ? width / count : 0
  const isVisible = index >= 0 && segmentWidth > 0
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: position.get() * segmentWidth }],
    }
  })

  useEffect(() => {
    position.set(withTiming(index, { duration: motion.slideMs, easing: slideEasing }))
  }, [index, motion.slideMs, position])

  function handleLayout(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return (
    <View
      onLayout={handleLayout}
      pointerEvents="none"
      style={styles.track}
    >
      {isVisible
        ? (
          <Animated.View style={[styles.pill, { width: segmentWidth }, animatedStyle]} />
        )
        : null
      }
    </View>
  )
}

const styles = StyleSheet.create({
  pill: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 999,
    height: '100%',
  },
  track: {
    bottom: 3,
    left: 3,
    position: 'absolute',
    right: 3,
    top: 3,
  },
})
