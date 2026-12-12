// React
import { Text } from 'react-native'

// Types
import { TextRoleProps } from '../../../domain/types/textRoleStyle/textRoleStyle'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type PViewProps = TextRoleProps

export function PView({ style, ...rest }: PViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.p, { color: theme.color.text }, style]} />
}
