// React
import { Text, TextProps } from 'react-native'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type H1ViewProps = TextProps

export function H1View({ style, ...rest }: H1ViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.h1, { color: theme.color.text }, style]} />
}
