// React
import { Text, TextProps } from 'react-native'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type H3ViewProps = TextProps

export function H3View({ style, ...rest }: H3ViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.h3, { color: theme.color.text }, style]} />
}
