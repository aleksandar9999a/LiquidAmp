// React
import { ReactNode, useEffect, useRef } from 'react'
import { StyleProp, ViewStyle } from 'react-native'

// Services
import { motionCurve } from '../../../domain/services/themeService/themeService'

// Third-Party Libs
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'

// Hooks
import { useMotion } from '../../hooks/useMotion/useMotion'


const entranceEasing = Easing.bezier(motionCurve[0], motionCurve[1], motionCurve[2], motionCurve[3])

type EntranceVariant = 'rise' | 'expand'

type EntranceViewProps = {
  isShown: boolean
  children?: ReactNode
  index?: number
  variant?: EntranceVariant
  style?: StyleProp<ViewStyle>
}

export function EntranceView({ children, index = 0, isShown, style, variant = 'rise' }: EntranceViewProps) {
  const motion = useMotion()
  const progress = useSharedValue(0)
  const hasEntered = useRef(false)
  const isExpanding = variant === 'expand'
  const startShift = isExpanding ? motion.expandShift : motion.entranceShift
  const startScale = isExpanding ? motion.expandScale : 1
  const duration = isExpanding ? motion.expandMs : motion.entranceMs
  const delay = index * motion.staggerMs
  const animatedStyle = useAnimatedStyle(() => {
    const value = progress.get()

    return {
      opacity: value,
      transform: [{ translateY: (1 - value) * startShift }, { scale: startScale + (1 - startScale) * value }],
    }
  })

  useEffect(() => {
    // The tab shows a screen before its focus reaches JS, so a hidden screen waits dimmed instead of empty.
    if (!isShown) {
      if (hasEntered.current) {
        progress.set(motion.returnFloor)
      }

      return
    }

    // Only the first entrance staggers; a return lights the whole screen up at once.
    const startDelay = hasEntered.current ? 0 : delay

    hasEntered.current = true
    progress.set(withDelay(startDelay, withTiming(1, { duration, easing: entranceEasing })))
  }, [delay, duration, isShown, motion.returnFloor, progress])

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
}
