// React
import { StyleSheet, Text } from 'react-native'

// Types
import { TextRoleProps } from '../../../domain/types/textRoleStyle/textRoleStyle'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type LcdTextViewProps = TextRoleProps & {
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
