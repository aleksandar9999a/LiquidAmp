// React
import { ReactNode } from 'react'
import { Image, StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// Assets
import scanlines from '../../../../../../assets/images/lcd-scanlines.png'

// Third-Party Libs
import { LinearGradient } from 'expo-linear-gradient'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


const shadeColors = ['rgba(0, 0, 0, 0.7)', 'rgba(0, 0, 0, 0)'] as const

type LcdPanelViewProps = {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function LcdPanelView({ children, style }: LcdPanelViewProps) {
  const theme = useTheme()

  return (
    <View style={[styles.panel, { backgroundColor: theme.color.lcdBlack }, style]}>
      <Image
        pointerEvents="none"
        resizeMode="repeat"
        source={scanlines}
        style={StyleSheet.absoluteFill}
      />

      <LinearGradient colors={shadeColors} pointerEvents="none" style={styles.shade} />

      {children}
    </View>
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
