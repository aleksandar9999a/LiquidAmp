// React
import { ReactNode } from 'react'
import { StyleProp, ViewStyle } from 'react-native'

// Types
import { Motion } from '../../../domain/types/motion/motion'
import { SwapKind } from '../../../domain/types/swapKind/swapKind'

// Third-Party Libs
import Animated, { FadeIn, FadeInDown, FadeInLeft, FadeInRight, FadeOut, FadeOutUp, LayoutAnimationConfig, ReduceMotion, ZoomIn, ZoomOut } from 'react-native-reanimated'

// Hooks
import { useMotion } from '../../hooks/useMotion/useMotion'


// Text and icons travel half as far as covers, so they stay inside their row.
const riseRatio = 0.5

const enteringFor = (kind: SwapKind, motion: Motion) => {
  if (kind === SwapKind.Forward) {
    return FadeInRight.withInitialValues({ translateX: motion.swapShift }).duration(motion.swapMs)
  }

  if (kind === SwapKind.Back) {
    return FadeInLeft.withInitialValues({ translateX: -motion.swapShift }).duration(motion.swapMs)
  }

  if (kind === SwapKind.Rise) {
    return FadeInDown.withInitialValues({ translateY: motion.swapShift * riseRatio }).duration(motion.swapMs)
  }

  if (kind === SwapKind.Pop && !motion.isReduced) {
    return ZoomIn.duration(motion.swapMs)
  }

  return FadeIn.duration(motion.swapMs)
}

// Forward and Back leave with a plain fade, because the leaving view keeps the props of its previous render.
const exitingFor = (kind: SwapKind, motion: Motion) => {
  if (kind === SwapKind.Rise) {
    return FadeOutUp.withTargetValues({ translateY: -motion.swapShift * riseRatio }).duration(motion.swapMs)
  }

  if (kind === SwapKind.Pop && !motion.isReduced) {
    return ZoomOut.duration(motion.swapMs)
  }

  return FadeOut.duration(motion.swapMs)
}

type SwapViewProps = {
  swapKey: string
  children?: ReactNode
  kind?: SwapKind
  style?: StyleProp<ViewStyle>
}

export function SwapView({ children, kind = SwapKind.Fade, style, swapKey }: SwapViewProps) {
  const motion = useMotion()
  const entering = enteringFor(kind, motion).reduceMotion(ReduceMotion.Never)
  const exiting = exitingFor(kind, motion).reduceMotion(ReduceMotion.Never)

  return (
    <LayoutAnimationConfig skipEntering skipExiting>
      <Animated.View
        key={swapKey}
        entering={entering}
        exiting={exiting}
        style={style}
      >
        {children}
      </Animated.View>
    </LayoutAnimationConfig>
  )
}
