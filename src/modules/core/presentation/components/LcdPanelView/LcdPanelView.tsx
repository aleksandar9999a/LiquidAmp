// React
import { ReactNode, useId } from 'react'
import { StyleProp, StyleSheet, ViewStyle } from 'react-native'

// UI
import { svgId } from '../../../helpers/svgId/svgId'

// Services
import { motionCurve } from '../../../domain/services/themeService/themeService'

// Third-Party Libs
import { LinearGradient } from 'expo-linear-gradient'
import Animated, { Easing, LinearTransition } from 'react-native-reanimated'
import { Defs, Pattern, Rect, Svg } from 'react-native-svg'

// Hooks
import { useMotion } from '../../hooks/useMotion/useMotion'
import { useTheme } from '../../hooks/useTheme/useTheme'


const scanlineStep = 3
const scanlineHeight = 1
const scanlineOpacity = 0.022
const shadeColors = ['rgba(0, 0, 0, 0.7)', 'rgba(0, 0, 0, 0)'] as const
const reflowEasing = Easing.bezier(motionCurve[0], motionCurve[1], motionCurve[2], motionCurve[3])

type LcdPanelViewProps = {
  children?: ReactNode
  canReflow?: boolean
  style?: StyleProp<ViewStyle>
}

export function LcdPanelView({ canReflow = false, children, style }: LcdPanelViewProps) {
  const theme = useTheme()
  const motion = useMotion()
  const patternId = svgId(useId(), 'scanlines')
  const layout = canReflow ? LinearTransition.duration(motion.swapMs).easing(reflowEasing) : undefined

  return (
    <Animated.View layout={layout} style={[styles.panel, { backgroundColor: theme.color.lcdBlack }, style]}>
      <Svg pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern
            height={scanlineStep}
            id={patternId}
            patternUnits="userSpaceOnUse"
            width={scanlineStep}
          >
            <Rect
              fill="#FFFFFF"
              fillOpacity={scanlineOpacity}
              height={scanlineHeight}
              width={scanlineStep}
            />
          </Pattern>
        </Defs>

        <Rect
          fill={`url(#${patternId})`}
          height="100%"
          width="100%"
        />
      </Svg>

      <LinearGradient
        colors={shadeColors}
        pointerEvents="none"
        style={styles.shade}
      />

      {children}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  panel: {
    borderBottomColor: 'rgba(255, 255, 255, 0.14)',
    borderColor: 'rgba(255, 255, 255, 0.07)',
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  shade: {
    height: 10,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
})
