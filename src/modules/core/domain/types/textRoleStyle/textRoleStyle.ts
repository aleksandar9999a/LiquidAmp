// React
import { StyleProp, TextProps, TextStyle } from 'react-native'


// Callers do not restyle a text role.
type TextMetric =
  | 'fontFamily'
  | 'fontSize'
  | 'fontStyle'
  | 'fontVariant'
  | 'fontWeight'
  | 'letterSpacing'
  | 'lineHeight'
  | 'textTransform'

export type TextRoleStyle = Omit<TextStyle, TextMetric>

export type TextRoleProps = Omit<TextProps, 'style'> & {
  style?: StyleProp<TextRoleStyle>
}
