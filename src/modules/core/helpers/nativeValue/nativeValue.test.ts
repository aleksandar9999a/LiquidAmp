// React
import { Animated } from 'react-native'

// Helpers
import { nativeValue } from './nativeValue'


describe('nativeValue', () => {
  it('creates one animated value', () => {
    expect(nativeValue(0.25)).toBeInstanceOf(Animated.Value)
  })
})
