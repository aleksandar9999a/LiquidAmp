// React
import { Text } from 'react-native'

// Types
import { TextRoleProps } from '../../../domain/types/textRoleStyle/textRoleStyle'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type LabelViewProps = TextRoleProps

export function LabelView({ style, ...rest }: LabelViewProps) {
  const theme = useTheme()

  return <Text {...rest} style={[theme.type.label, { color: theme.color.text }, style]} />
}
