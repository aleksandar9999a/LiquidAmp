// React
import { Text } from 'react-native'

// Types
import { TextRoleProps } from '../../../domain/types/textRoleStyle/textRoleStyle'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type H6ViewProps = TextRoleProps

export function H6View({ style, ...rest }: H6ViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.h6, { color: theme.color.text }, style]} />
}
