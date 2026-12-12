// React
import { Text, TextProps } from 'react-native'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type SpanViewProps = TextProps

export function SpanView({ style, ...rest }: SpanViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.span, { color: theme.color.text }, style]} />
}
