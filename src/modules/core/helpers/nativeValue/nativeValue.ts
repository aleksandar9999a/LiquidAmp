// React
import { Animated } from 'react-native'


export function nativeValue(initial: number) {
  return new Animated.Value(initial, { useNativeDriver: true })
}
