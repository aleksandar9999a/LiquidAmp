// Modules
import { Track } from '@/core'



export type PlaybackSession = {
  queue: Track[]
  sourceQueue: Track[]
  queueIndex: number
  position: number
  volume: number
  isShuffleOn: boolean
  isRepeatOn: boolean
  queueTitle: string
  queueSourceId: string
}
