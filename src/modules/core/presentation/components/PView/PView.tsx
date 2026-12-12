// React
import { Text, TextProps } from 'react-native'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type PViewProps = TextProps

export function PView({ style, ...rest }: PViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.p, { color: theme.color.text }, style]} />
}
