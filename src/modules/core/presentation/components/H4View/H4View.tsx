// React
import { Text, TextProps } from 'react-native'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type H4ViewProps = TextProps

export function H4View({ style, ...rest }: H4ViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.h4, { color: theme.color.text }, style]} />
}
