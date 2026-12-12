// React
import { Text, TextProps } from 'react-native'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type SmallViewProps = TextProps

export function SmallView({ style, ...rest }: SmallViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.small, { color: theme.color.text }, style]} />
}
