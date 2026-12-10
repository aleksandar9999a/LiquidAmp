// React
import { useEffect } from 'react'
import { StyleSheet } from 'react-native'

// Third-Party Libs
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'


const fadeDuration = 180

type FadeFillViewProps = {
  color?: string
  isVisible?: boolean
}

export function FadeFillView({ color = 'transparent', isVisible = false }: FadeFillViewProps) {
  const opacity = useSharedValue(isVisible ? 1 : 0)
  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    }
  })

  useEffect(() => {
    opacity.set(withTiming(isVisible ? 1 : 0, { duration: fadeDuration }))
  }, [isVisible, opacity])

  return (
    <Animated.View pointerEvents="none" style={[styles.fill, { backgroundColor: color }, animatedStyle]} />
  )
}

const styles = StyleSheet.create({
  fill: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
})
