// React
import { Text, TextProps } from 'react-native'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type H6ViewProps = TextProps

export function H6View({ style, ...rest }: H6ViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.h6, { color: theme.color.text }, style]} />
}
