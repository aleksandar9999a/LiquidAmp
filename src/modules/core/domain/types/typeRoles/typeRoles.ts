// React
import { TextStyle } from 'react-native'


type TypeRole = {
  fontFamily: string
  fontSize: number
  fontWeight: TextStyle['fontWeight']
  letterSpacing?: number
  textTransform?: TextStyle['textTransform']
}

export type TypeRoles = {
  h1: TypeRole
  h2: TypeRole
  h3: TypeRole
  h4: TypeRole
  h5: TypeRole
  h6: TypeRole
  p: TypeRole
  small: TypeRole
  span: TypeRole
  label: TypeRole
}
