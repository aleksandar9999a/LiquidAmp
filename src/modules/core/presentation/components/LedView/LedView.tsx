// React
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


const diameterBySize = {
  small: 4,
  regular: 6,
} as const

type LedSize = keyof typeof diameterBySize

type LedViewProps = {
  color?: string
  faintColor?: string
  size?: LedSize
  active?: boolean
  style?: StyleProp<ViewStyle>
}

export function LedView({ color, faintColor, active, size = 'regular', style }: LedViewProps) {
  const theme = useTheme()
  const isLit = active === true
  const litColor = color ?? theme.color.lcd
  const diameter = diameterBySize[size]

  return (
    <View
      style={[
        styles.led,
        {
          backgroundColor: isLit ? litColor : (faintColor ?? theme.color.lcdFaint),
          borderRadius: diameter / 2,
          height: diameter,
          shadowColor: litColor,
          shadowOpacity: isLit ? 1 : 0,
          width: diameter,
        },
        style,
      ]}
    />
  )
}

const styles = StyleSheet.create({
  led: {
    // shadowOffset: {
    //   height: 0,
    //   width: 0,
    // },
    // shadowRadius: 3,
  },
})
