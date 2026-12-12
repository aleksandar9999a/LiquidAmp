// React
import { Text, TextProps } from 'react-native'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type H2ViewProps = TextProps

export function H2View({ style, ...rest }: H2ViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.h2, { color: theme.color.text }, style]} />
}
