// React
import { Text } from 'react-native'

// Types
import { TextRoleProps } from '../../../domain/types/textRoleStyle/textRoleStyle'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type H3ViewProps = TextRoleProps

export function H3View({ style, ...rest }: H3ViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.h3, { color: theme.color.text }, style]} />
}
