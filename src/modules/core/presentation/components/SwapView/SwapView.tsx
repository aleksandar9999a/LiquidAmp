// React
import { ReactNode, useEffect, useRef, useState } from 'react'
import { Animated, StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// Helpers
import { nativeValue } from '../../../helpers/nativeValue/nativeValue'

// Types
import { SwapKind } from '../../../domain/types/swapKind/swapKind'

// Hooks
import { useMotion } from '../../hooks/useMotion/useMotion'


// Text and icons travel half as far as covers, so they stay inside their row.
const riseRatio = 0.5

type LeavingFrame = {
  key: string
  node: ReactNode
}

type SwapViewProps = {
  swapKey: string
  children?: ReactNode
  kind?: SwapKind
  style?: StyleProp<ViewStyle>
}

function span(progress: Animated.Value, from: number, to: number) {
  return progress.interpolate({
    inputRange: [0, 1],
    outputRange: [from, to],
  })
}

function enterStyle(kind: SwapKind, shift: number, isReduced: boolean, progress: Animated.Value) {
  const opacity = span(progress, 0, 1)

  if (kind === SwapKind.Forward) {
    return { opacity, transform: [{ translateX: span(progress, shift, 0) }] }
  }

  if (kind === SwapKind.Back) {
    return { opacity, transform: [{ translateX: span(progress, -shift, 0) }] }
  }

  if (kind === SwapKind.Rise) {
    return { opacity, transform: [{ translateY: span(progress, shift * riseRatio, 0) }] }
  }

  if (kind === SwapKind.Pop && !isReduced) {
    return { opacity, transform: [{ scale: span(progress, 0, 1) }] }
  }

  return { opacity }
}

function exitStyle(kind: SwapKind, shift: number, isReduced: boolean, progress: Animated.Value) {
  const opacity = span(progress, 1, 0)

  if (kind === SwapKind.Rise) {
    return { opacity, transform: [{ translateY: span(progress, 0, -shift * riseRatio) }] }
  }

  if (kind === SwapKind.Pop && !isReduced) {
    return { opacity, transform: [{ scale: span(progress, 1, 0) }] }
  }

  return { opacity }
}

export function SwapView({ children, kind = SwapKind.Fade, style, swapKey }: SwapViewProps) {
  const motion = useMotion()
  const previousChildren = useRef(children)
  const previousKey = useRef(swapKey)
  const [enter] = useState(() => nativeValue(0))
  const [exit] = useState(() => nativeValue(0))
  const styleKey = `${kind}:${motion.swapShift}:${motion.isReduced}`
  const [enterMotion, setEnterMotion] = useState(() => {
    return { key: styleKey, style: enterStyle(kind, motion.swapShift, motion.isReduced, enter) }
  })
  const [exitMotion, setExitMotion] = useState(() => {
    return { key: styleKey, style: exitStyle(kind, motion.swapShift, motion.isReduced, exit) }
  })
  const [leaving, setLeaving] = useState<LeavingFrame | null>(null)

  if (enterMotion.key !== styleKey) {
    setEnterMotion({ key: styleKey, style: enterStyle(kind, motion.swapShift, motion.isReduced, enter) })
    setExitMotion({ key: styleKey, style: exitStyle(kind, motion.swapShift, motion.isReduced, exit) })
  }

  useEffect(() => {
    if (previousKey.current !== swapKey) {
      setLeaving({ key: previousKey.current, node: previousChildren.current })
      previousKey.current = swapKey
    }

    previousChildren.current = children
  }, [children, swapKey])

  useEffect(() => {
    enter.setValue(0)

    const animation = Animated.timing(enter, {
      duration: motion.swapMs,
      easing: motion.easing,
      toValue: 1,
      useNativeDriver: true,
    })

    animation.start()

    return () => {
      animation.stop()
    }
  }, [enter, motion.easing, motion.swapMs, swapKey])

  useEffect(() => {
    if (!leaving) {
      return
    }

    const token = leaving.key

    exit.setValue(0)

    const animation = Animated.timing(exit, {
      duration: motion.swapMs,
      easing: motion.easing,
      toValue: 1,
      useNativeDriver: true,
    })

    animation.start(({ finished }) => {
      if (!finished) {
        return
      }

      setLeaving((current) => {
        if (!current || current.key !== token) {
          return current
        }

        return null
      })
    })

    return () => {
      animation.stop()
    }
  }, [exit, leaving, motion.easing, motion.swapMs])

  return (
    <View style={style}>
      {leaving
        ? (
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, exitMotion.style]}
          >
            {leaving.node}
          </Animated.View>
        )
        : null
      }

      <Animated.View style={[style ? styles.fill : undefined, enterMotion.style]}>
        {children}
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
})
