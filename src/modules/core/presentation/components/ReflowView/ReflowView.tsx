// React
import { ReactNode, useEffect, useState } from 'react'
import { Animated, StyleProp, ViewStyle } from 'react-native'

// Helpers
import { nativeValue } from '../../../helpers/nativeValue/nativeValue'

// Hooks
import { useMotion } from '../../hooks/useMotion/useMotion'


type ReflowViewProps = {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function ReflowView({ children, style }: ReflowViewProps) {
  const motion = useMotion()
  const [opacity] = useState(() => nativeValue(0))

  useEffect(() => {
    const animation = Animated.timing(opacity, {
      duration: motion.swapMs,
      easing: motion.easing,
      toValue: 1,
      useNativeDriver: true,
    })

    animation.start()

    return () => {
      animation.stop()
    }
  }, [motion.easing, motion.swapMs, opacity])

  return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>
}
