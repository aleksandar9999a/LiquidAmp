// React
import { Text } from 'react-native'

// Types
import { TextRoleProps } from '../../../domain/types/textRoleStyle/textRoleStyle'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type H2ViewProps = TextRoleProps

export function H2View({ style, ...rest }: H2ViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.h2, { color: theme.color.text }, style]} />
}
