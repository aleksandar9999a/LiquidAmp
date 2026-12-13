// React
import { ReactNode } from 'react'
import { Pressable, StyleProp, ViewStyle } from 'react-native'

// Third-Party Libs
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'


const pressedScale = 0.96
const pressedOpacity = 0.82
// Tension 220 and friction 7, in the stiffness and damping Reanimated expects.
const springDamping = 22
const springMass = 1
const springStiffness = 881.8

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

const springConfig = {
  damping: springDamping,
  mass: springMass,
  stiffness: springStiffness,
}

type PressableViewProps = {
  accessibilityLabel?: string
  children?: ReactNode
  onLongPress?: () => void
  onPress?: () => void
  disabled?: boolean
  selected?: boolean
  style?: StyleProp<ViewStyle>
}

export function PressableView({ accessibilityLabel = '', children, disabled, onLongPress, selected, onPress, style }: PressableViewProps) {
  const pressed = useSharedValue(0)
  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(pressed.value, [0, 1], [1, pressedOpacity]),
      transform: [
        {
          scale: interpolate(pressed.value, [0, 1], [1, pressedScale]),
        },
      ],
    }
  })

  function handlePressIn() {
    pressed.set(withSpring(1, springConfig))
  }

  function handlePressOut() {
    pressed.set(withSpring(0, springConfig))
  }

  return (
    <AnimatedPressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={
        // eslint-disable-next-line no-restricted-syntax -- False is a chosen state. A missing value leaves it unset.
        selected === undefined
          ? { disabled }
          : { disabled, selected }
      }
      disabled={disabled}
      onLongPress={onLongPress}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[style, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  )
}
