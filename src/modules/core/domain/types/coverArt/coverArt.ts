export type CoverStop = {
  offset: number
  color: string
  opacity: number
}

export type CoverShape = {
  x: number
  y: number
  radiusX: number
  radiusY: number
  stops: CoverStop[]
}

export type CoverBand = {
  x: number
  y: number
  width: number
  height: number
  rotation: number
  color: string
}

export type CoverArt = {
  angle: number
  stops: CoverStop[]
  shapes: CoverShape[]
  bands: CoverBand[]
}
