// React
import { StyleSheet, Text, TextProps } from 'react-native'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type LcdTextViewProps = TextProps & {
  glowColor?: string
}

export function LcdTextView({ glowColor, style, ...rest }: LcdTextViewProps) {
  const theme = useTheme()

  return (
    <Text
      {...rest}
      style={[
        theme.type.span,
        styles.glow,
        { color: theme.color.lcd, textShadowColor: glowColor ?? theme.color.lcdGlow },
        style,
      ]}
    />
  )
}

const styles = StyleSheet.create({
  glow: {
    textShadowOffset: {
      height: 0,
      width: 0,
    },
    textShadowRadius: 6,
  },
})
