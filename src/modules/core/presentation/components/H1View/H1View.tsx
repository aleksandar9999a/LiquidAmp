// React
import { Text } from 'react-native'

// Types
import { TextRoleProps } from '../../../domain/types/textRoleStyle/textRoleStyle'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type H1ViewProps = TextRoleProps

export function H1View({ style, ...rest }: H1ViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.h1, { color: theme.color.text }, style]} />
}
