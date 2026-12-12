// React
import { Text } from 'react-native'

// Types
import { TextRoleProps } from '../../../domain/types/textRoleStyle/textRoleStyle'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type SpanViewProps = TextRoleProps

export function SpanView({ style, ...rest }: SpanViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.span, { color: theme.color.text }, style]} />
}
