// React
import { ReactNode, useEffect, useState } from 'react'
import { Animated, StyleProp, ViewStyle } from 'react-native'

// Helpers
import { nativeValue } from '../../../helpers/nativeValue/nativeValue'

// Hooks
import { useMotion } from '../../hooks/useMotion/useMotion'


type EntranceViewProps = {
  isShown: boolean
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function EntranceView({ children, isShown, style }: EntranceViewProps) {
  const motion = useMotion()
  const shift = motion.entranceShift
  const duration = motion.entranceMs
  const [progress] = useState(() => nativeValue(0))
  const [animatedStyle] = useState(() => {
    return {
      opacity: progress,
      transform: [
        {
          translateY: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [shift, 0],
          }),
        },
      ],
    }
  })

  useEffect(() => {
    if (!isShown) {
      progress.setValue(motion.returnFloor)

      return
    }

    const animation = Animated.timing(progress, {
      duration,
      easing: motion.easing,
      toValue: 1,
      useNativeDriver: true,
    })

    animation.start()

    return () => {
      animation.stop()
    }
  }, [duration, isShown, motion.easing, motion.returnFloor, progress])

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
}
