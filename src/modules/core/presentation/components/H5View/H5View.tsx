// React
import { Text } from 'react-native'

// Types
import { TextRoleProps } from '../../../domain/types/textRoleStyle/textRoleStyle'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type H5ViewProps = TextRoleProps

export function H5View({ style, ...rest }: H5ViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.h5, { color: theme.color.text }, style]} />
}
