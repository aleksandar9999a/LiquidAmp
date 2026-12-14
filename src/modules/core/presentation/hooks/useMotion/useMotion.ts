// React
import { Easing } from 'react-native'

// Services
import { motionCurve, fullMotion } from '../../../domain/services/themeService/themeService'


const motionEasing = Easing.bezier(...motionCurve)

export function useMotion() {
  return {
    ...fullMotion,
    easing: motionEasing,
  }
}
