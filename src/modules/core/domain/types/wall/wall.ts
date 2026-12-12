export type WallGlow = {
  x: number
  y: number
  radiusX: number
  radiusY: number
  color: string
  opacity: number
}

export type Wall = {
  base: string
  glows: WallGlow[]
}
