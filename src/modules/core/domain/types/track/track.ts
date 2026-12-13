export type Track = {
  id: string
  title: string
  artist: string
  uri: string
  duration: number
  addedAt?: number
  album?: string
  year?: number
  bitrate?: number
  sampleRate?: number
  channels?: number
  artworkUri?: string
}
