// React
import { ReactNode } from 'react'
import { Image, StyleProp, StyleSheet, ViewStyle } from 'react-native'

// Assets
import scanlines from '../../../../../../assets/images/lcd-scanlines.png'

// Third-Party Libs
import { LinearGradient } from 'expo-linear-gradient'
import Animated, { LinearTransition } from 'react-native-reanimated'

// Hooks
import { useMotion } from '../../hooks/useMotion/useMotion'
import { useTheme } from '../../hooks/useTheme/useTheme'


const shadeColors = ['rgba(0, 0, 0, 0.7)', 'rgba(0, 0, 0, 0)'] as const

type LcdPanelViewProps = {
  children?: ReactNode
  canReflow?: boolean
  style?: StyleProp<ViewStyle>
}

export function LcdPanelView({ canReflow = false, children, style }: LcdPanelViewProps) {
  const theme = useTheme()
  const motion = useMotion()
  const layout = canReflow ? LinearTransition.duration(motion.swapMs).easing(motion.easing) : undefined

  return (
    <Animated.View layout={layout} style={[styles.panel, { backgroundColor: theme.color.lcdBlack }, style]}>
      <Image
        pointerEvents="none"
        resizeMode="repeat"
        source={scanlines}
        style={StyleSheet.absoluteFill}
      />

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
