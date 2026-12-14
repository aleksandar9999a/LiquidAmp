// React
import { useEffect, useState } from 'react'
import { Animated, StyleSheet } from 'react-native'

// Assets
import flag from '../../../../../../assets/images/slider-flag.png'

// Helpers
import { nativeValue } from '../../../helpers/nativeValue/nativeValue'

// Third-Party Libs
import { Image } from 'expo-image'

// Hooks
import { useMotion } from '../../hooks/useMotion/useMotion'
import { useTheme } from '../../hooks/useTheme/useTheme'


const flagWidth = 9
const flagHeight = 11
const flagLift = 13
// A loose spring lets the flag bounce once, like it landed on the groove.
const dropDamping = 9
const dropMass = 1
const dropStiffness = 100

type SliderFlagViewProps = {
  grooveTop: number
  mark: number
  trackWidth: number
}

export function SliderFlagView({ grooveTop, mark, trackWidth }: SliderFlagViewProps) {
  const theme = useTheme()
  const motion = useMotion()
  const [opacity] = useState(() => nativeValue(0))
  const [shift] = useState(() => nativeValue(motion.isReduced ? 0 : -motion.dropShift))
  const left = mark * trackWidth - flagWidth / 2
  const top = grooveTop - flagLift

  useEffect(() => {
    const fade = Animated.timing(opacity, {
      duration: motion.swapMs,
      easing: motion.easing,
      toValue: 1,
      useNativeDriver: true,
    })

    if (motion.isReduced) {
      fade.start()

      return () => {
        fade.stop()
      }
    }

    const drop = Animated.spring(shift, {
      damping: dropDamping,
      mass: dropMass,
      stiffness: dropStiffness,
      toValue: 0,
      useNativeDriver: true,
    })
    const animation = Animated.parallel([fade, drop])

    animation.start()

    return () => {
      animation.stop()
    }
  }, [motion.easing, motion.isReduced, motion.swapMs, opacity, shift])

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.flag, { left, opacity, top, transform: [{ translateY: shift }] }]}
    >
      <Image
        contentFit="fill"
        source={flag}
        style={styles.flagImage}
        tintColor={theme.color.amber}
      />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  flag: {
    position: 'absolute',
  },
  flagImage: {
    height: flagHeight,
    width: flagWidth,
  },
})
