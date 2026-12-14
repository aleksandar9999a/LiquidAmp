// React
import { useEffect, useState } from 'react'
import { Animated, LayoutChangeEvent, StyleSheet, View } from 'react-native'

// Helpers
import { nativeValue } from '../../../helpers/nativeValue/nativeValue'

// Hooks
import { useMotion } from '../../hooks/useMotion/useMotion'


type SegmentIndicatorViewProps = {
  count: number
  index: number
}

function slideFor(position: Animated.Value, segmentWidth: number) {
  return position.interpolate({
    inputRange: [0, 1],
    outputRange: [0, segmentWidth],
    extrapolate: 'extend',
  })
}

export function SegmentIndicatorView({ count, index }: SegmentIndicatorViewProps) {
  const motion = useMotion()
  const [width, setWidth] = useState(0)
  const [position] = useState(() => nativeValue(index))
  const segmentWidth = count > 0 ? width / count : 0
  const isVisible = index >= 0 && segmentWidth > 0
  const [slide, setSlide] = useState(() => {
    return { width: segmentWidth, translateX: slideFor(position, segmentWidth) }
  })

  if (slide.width !== segmentWidth) {
    setSlide({ width: segmentWidth, translateX: slideFor(position, segmentWidth) })
  }

  useEffect(() => {
    const animation = Animated.timing(position, {
      duration: motion.slideMs,
      easing: motion.easing,
      toValue: index,
      useNativeDriver: true,
    })

    animation.start()

    return () => {
      animation.stop()
    }
  }, [index, motion.easing, motion.slideMs, position])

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
          <Animated.View
            style={[
              styles.pill,
              { width: segmentWidth, transform: [{ translateX: slide.translateX }] },
            ]}
          />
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
