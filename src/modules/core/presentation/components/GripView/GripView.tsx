// React
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


const lineKeys = ['top', 'middle', 'bottom']

type GripViewProps = {
  color?: string
  style?: StyleProp<ViewStyle>
}

export function GripView({ color, style }: GripViewProps) {
  const theme = useTheme()
  const lineColor = color ?? theme.color.amber

  return (
    <View style={[styles.grip, style]}>
      {lineKeys.map((key) => (
        <View key={key} style={[styles.line, { backgroundColor: lineColor }]} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  grip: {
    flex: 1,
    gap: 2,
    opacity: 0.56,
  },
  line: {
    borderRadius: 1,
    height: 1,
  },
})
