// Types
import { Motion } from '../../../domain/types/motion/motion'


const fullMotion: Motion = {
  entranceMs: 220,
  entranceShift: 8,
  staggerMs: 40,
  returnFloor: 0.5,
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

// Reduce Motion keeps a short fade and drops every shift, scale, spring and stagger.
const reducedMotion: Motion = {
  entranceMs: 160,
  entranceShift: 0,
  staggerMs: 0,
  returnFloor: 0.5,
  expandMs: 160,
  expandScale: 1,
  expandShift: 0,
  swapMs: 160,
  swapShift: 0,
  slideMs: 0,
  flashMs: 520,
  dropShift: 0,
  holdScale: 1,
  stretchLimit: 0,
  isReduced: true,
}

export const motionCurve = [0.32, 0.72, 0, 1] as const

export function motionFor(isReduced: boolean) {
  return isReduced ? reducedMotion : fullMotion
}
