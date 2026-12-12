// React
import { Text } from 'react-native'

// Types
import { TextRoleProps } from '../../../domain/types/textRoleStyle/textRoleStyle'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type SmallViewProps = TextRoleProps

export function SmallView({ style, ...rest }: SmallViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.small, { color: theme.color.text }, style]} />
}
