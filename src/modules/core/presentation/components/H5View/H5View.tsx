// React
import { Text, TextProps } from 'react-native'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type H5ViewProps = TextProps

export function H5View({ style, ...rest }: H5ViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.h5, { color: theme.color.text }, style]} />
}
