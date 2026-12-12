// Types
import { Wall } from '../../../domain/types/wall/wall'
import { WallName } from '../../../domain/types/wallName/wallName'


const wallByName: Record<WallName, Wall> = {
  [WallName.Library]: {
    base: '#08090F',
    glows: [
      { x: 0, y: 0, radiusX: 70, radiusY: 45, color: '#2F5BFF', opacity: 0.5 },
      { x: 100, y: 30, radiusX: 60, radiusY: 40, color: '#00C8AA', opacity: 0.3 },
      { x: 50, y: 100, radiusX: 80, radiusY: 50, color: '#FF5A1F', opacity: 0.25 },
    ],
  },
  [WallName.Search]: {
    base: '#07090E',
    glows: [
      { x: 100, y: 0, radiusX: 70, radiusY: 45, color: '#00C8AA', opacity: 0.35 },
      { x: 0, y: 35, radiusX: 60, radiusY: 40, color: '#2F5BFF', opacity: 0.4 },
      { x: 50, y: 100, radiusX: 80, radiusY: 50, color: '#7A2CFF', opacity: 0.3 },
    ],
  },
  [WallName.Bookmarks]: {
    base: '#0B0910',
    glows: [
      { x: 100, y: 0, radiusX: 70, radiusY: 40, color: '#FFB020', opacity: 0.42 },
      { x: 0, y: 40, radiusX: 60, radiusY: 45, color: '#C428A0', opacity: 0.3 },
      { x: 50, y: 100, radiusX: 80, radiusY: 50, color: '#2F5BFF', opacity: 0.3 },
    ],
  },
  [WallName.Playlists]: {
    base: '#09080F',
    glows: [
      { x: 0, y: 0, radiusX: 70, radiusY: 40, color: '#7A2CFF', opacity: 0.45 },
      { x: 100, y: 45, radiusX: 60, radiusY: 45, color: '#FF5A8C', opacity: 0.22 },
      { x: 50, y: 100, radiusX: 80, radiusY: 50, color: '#FF5A1F', opacity: 0.28 },
    ],
  },
}

export function wallFor(name: WallName) {
  return wallByName[name]
}
