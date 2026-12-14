// React
import { ReactNode, useState } from 'react'
import { Animated, Pressable, StyleProp, ViewStyle } from 'react-native'

// Helpers
import { nativeValue } from '../../../helpers/nativeValue/nativeValue'


const pressedScale = 0.96
const pressedOpacity = 0.82
// Tension 220 and friction 7, converted to the stiffness and damping a spring takes.
const springDamping = 22
const springMass = 1
const springStiffness = 881.8

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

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
  const [pressed] = useState(() => nativeValue(0))
  const [animatedStyle] = useState(() => {
    return {
      opacity: pressed.interpolate({
        inputRange: [0, 1],
        outputRange: [1, pressedOpacity],
      }),
      transform: [
        {
          scale: pressed.interpolate({
            inputRange: [0, 1],
            outputRange: [1, pressedScale],
          }),
        },
      ],
    }
  })

  function handlePressIn() {
    Animated.spring(pressed, {
      damping: springDamping,
      mass: springMass,
      stiffness: springStiffness,
      toValue: 1,
      useNativeDriver: true,
    }).start()
  }

  function handlePressOut() {
    Animated.spring(pressed, {
      damping: springDamping,
      mass: springMass,
      stiffness: springStiffness,
      toValue: 0,
      useNativeDriver: true,
    }).start()
  }

  return (
    <AnimatedPressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={
        // eslint-disable-next-line no-restricted-syntax -- False is a chosen state. A missing value leaves it unset.
        selected === undefined ? { disabled } : { disabled, selected }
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
