// React
import { Text, TextProps } from 'react-native'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type LabelViewProps = TextProps

export function LabelView({ style, ...rest }: LabelViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.label, { color: theme.color.text }, style]} />
}
