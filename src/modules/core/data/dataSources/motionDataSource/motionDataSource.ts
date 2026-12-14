// Types
import { Motion } from '../../../domain/types/motion/motion'


export const fullMotion: Motion = {
  entranceMs: 220,
  entranceShift: 8,
  staggerMs: 40,
  returnFloor: 0,
  expandMs: 420,
  expandScale: 0.9,
  expandShift: 48,
  swapMs: 280,
  swapShift: 28,
  slideMs: 320,
  flashMs: 520,
  dropShift: 12,
  holdScale: 1.15,
  stretchLimit: 14,
  isReduced: false,
}

export const motionCurve = [0.2, 0.5, 0.7, 1] as const
