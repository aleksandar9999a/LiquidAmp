// Modules
import { Track } from '@/core'


export type Playlist = {
  id: string
  name: string
  tracks: readonly Track[]
  editedAt: number
}
