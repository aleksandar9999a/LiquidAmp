type TypeRole = {
  fontFamily: string
  fontSize: number
  fontWeight: string
}

export type TypeRoles = {
  title: TypeRole
  body: TypeRole
  lcd: TypeRole
  brand: TypeRole & {
    letterSpacing: number
  }
}
