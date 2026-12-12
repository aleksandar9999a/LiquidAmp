// React
import { ReactNode } from 'react'
import { StyleProp, ViewStyle } from 'react-native'

// Third-Party Libs
import Animated, { FadeIn, FadeOut, LinearTransition, ReduceMotion } from 'react-native-reanimated'

// Hooks
import { useMotion } from '../../hooks/useMotion/useMotion'


// A leaving item clears out before its neighbours finish moving into its place.
const exitShare = 0.5

type ReflowViewProps = {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function ReflowView({ children, style }: ReflowViewProps) {
  const motion = useMotion()
  const entering = FadeIn.duration(motion.swapMs).reduceMotion(ReduceMotion.Never)
  const exiting = FadeOut.duration(motion.swapMs * exitShare).reduceMotion(ReduceMotion.Never)
  const layout = LinearTransition.duration(motion.swapMs).easing(motion.easing)

  return (
    <Animated.View
      entering={entering}
      exiting={exiting}
      layout={layout}
      style={style}
    >
      {children}
    </Animated.View>
  )
}
