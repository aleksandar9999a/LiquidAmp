// Types
import { CoverArt, CoverBand, CoverShape, CoverStop } from '../../../domain/types/coverArt/coverArt'


const solidEdge = 0.97
const sunStripeCount = 10
const sunStripeTop = 59.5
const sunStripeStep = 2.4
const matrixColumns = 8
const matrixStep = 12
const matrixOffset = 6
const matrixDotRadius = 0.9

const stop = (offset: number, color: string, opacity = 1): CoverStop => {
  return { offset, color, opacity }
}

const disc = (x: number, y: number, radius: number, color: string, opacity = 1): CoverShape => {
  return {
    x,
    y,
    radiusX: radius,
    radiusY: radius,
    stops: [stop(0, color, opacity), stop(solidEdge, color, opacity), stop(1, color, 0)],
  }
}

const haze = (x: number, y: number, radiusX: number, radiusY: number, color: string, opacity: number): CoverShape => {
  return {
    x,
    y,
    radiusX,
    radiusY,
    stops: [stop(0, color, opacity), stop(1, color, 0)],
  }
}

const band = (y: number, height: number, color: string): CoverBand => {
  return { x: 0, y, width: 100, height, rotation: 0, color }
}

function sunStripes() {
  const stripes: CoverBand[] = []

  for (let index = 0; index < sunStripeCount; index += 1) {
    stripes.push({
      x: 27,
      y: sunStripeTop + index * sunStripeStep,
      width: 46,
      height: 0.72,
      rotation: 0,
      color: 'rgba(40, 8, 60, 0.92)',
    })
  }

  return stripes
}

function matrixDots() {
  const dots: CoverShape[] = []

  for (let row = 0; row < matrixColumns; row += 1) {
    for (let column = 0; column < matrixColumns; column += 1) {
      dots.push(disc(matrixOffset + column * matrixStep, matrixOffset + row * matrixStep, matrixDotRadius, '#3CFF6B'))
    }
  }

  return dots
}

const sunset: CoverArt = {
  angle: 180,
  stops: [stop(0, '#140629'), stop(0.45, '#3D0F5E'), stop(0.75, '#A3206B'), stop(1, '#FF7A18')],
  shapes: [
    {
      x: 50,
      y: 62,
      radiusX: 24,
      radiusY: 24,
      stops: [stop(0, '#FFE27A'), stop(0.46, '#FFB020'), stop(solidEdge, '#FF5A8A'), stop(1, '#FF5A8A', 0)],
    },
  ],
  bands: sunStripes(),
}

const bloom: CoverArt = {
  angle: 135,
  stops: [stop(0, '#2A0F3D'), stop(1, '#120822')],
  shapes: [disc(32, 36, 16, '#FF8AD8'), disc(66, 64, 24, '#7A5CFF', 0.9)],
  bands: [],
}

const vinyl: CoverArt = {
  angle: 180,
  stops: [stop(0, '#0B0B10'), stop(1, '#0B0B10')],
  shapes: [
    {
      x: 50,
      y: 50,
      radiusX: 31,
      radiusY: 31,
      stops: [stop(0, '#FFB020'), stop(0.4, '#FF4FD8'), stop(0.7, '#7A5CFF'), stop(solidEdge, '#00E0FF'), stop(1, '#00E0FF', 0)],
    },
    disc(50, 50, 8.8, '#FFFFFF', 0.5),
    disc(50, 50, 8, '#0B0B10'),
  ],
  bands: [],
}

const planet: CoverArt = {
  angle: 180,
  stops: [stop(0, '#030712'), stop(1, '#0B1A3A')],
  shapes: [
    {
      x: 62,
      y: 60,
      radiusX: 17,
      radiusY: 17,
      stops: [stop(0, '#8AE8FF'), stop(0.4, '#3FD0FF'), stop(solidEdge, '#1A5CFF'), stop(1, '#1A5CFF', 0)],
    },
    {
      x: 62,
      y: 60,
      radiusX: 30,
      radiusY: 5,
      stops: [stop(0.7, '#FFFFFF', 0), stop(0.8, '#FFFFFF', 0.55), stop(0.9, '#FFFFFF', 0)],
    },
    disc(18, 22, 0.8, '#FFFFFF'),
    disc(80, 18, 0.8, '#FFFFFF'),
    disc(30, 80, 0.8, '#FFFFFF'),
  ],
  bands: [],
}

const retro: CoverArt = {
  angle: 180,
  stops: [stop(0, '#F1E4C8'), stop(1, '#DCC79C')],
  shapes: [],
  bands: [band(56, 7, '#FF5A1F'), band(63, 7, '#FFB020'), band(70, 7, '#3FBF8F')],
}

const aurora: CoverArt = {
  angle: 180,
  stops: [stop(0, '#02101A'), stop(0.55, '#04303A'), stop(1, '#0A3A2F')],
  shapes: [haze(30, 40, 42, 21, '#3CFFA0', 0.7), haze(70, 30, 35, 21, '#7A50FF', 0.6)],
  bands: [],
}

const bolt: CoverArt = {
  angle: 160,
  stops: [stop(0, '#FF3B2F'), stop(0.55, '#FF7A18'), stop(1, '#2A0A0A')],
  shapes: [],
  bands: [
    { x: 38, y: -30, width: 6, height: 160, rotation: 25, color: '#FFE45C' },
    { x: 52, y: -30, width: 6, height: 160, rotation: 25, color: '#FFE45C' },
  ],
}

const matrix: CoverArt = {
  angle: 180,
  stops: [stop(0, '#0B1F12'), stop(1, '#04110A')],
  shapes: [haze(50, 50, 42, 42, '#3CFF6B', 0.35), ...matrixDots()],
  bands: [],
}

const venn: CoverArt = {
  angle: 180,
  stops: [stop(0, '#10131F'), stop(1, '#1C2236')],
  shapes: [disc(38, 50, 26, '#3FD0FF', 0.85), disc(62, 50, 26, '#FFD23F', 0.9)],
  bands: [],
}

export const coverArts: CoverArt[] = [sunset, bloom, vinyl, planet, retro, aurora, bolt, matrix, venn]
