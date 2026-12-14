// React
import { useEffect, useState } from 'react'
import { Animated, StyleSheet } from 'react-native'

// Helpers
import { nativeValue } from '../../../helpers/nativeValue/nativeValue'


const fadeDuration = 180

type FadeFillViewProps = {
  color?: string
  isVisible?: boolean
}

export function FadeFillView({ color = 'transparent', isVisible = false }: FadeFillViewProps) {
  const [opacity] = useState(() => nativeValue(isVisible ? 1 : 0))

  useEffect(() => {
    const animation = Animated.timing(opacity, {
      duration: fadeDuration,
      toValue: isVisible ? 1 : 0,
      useNativeDriver: true,
    })

    animation.start()

    return () => {
      animation.stop()
    }
  }, [isVisible, opacity])

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.fill, { backgroundColor: color }, { opacity }]}
    />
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
