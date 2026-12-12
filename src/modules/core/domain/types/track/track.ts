export type Track = {
  id: string
  title: string
  artist: string
  uri: string
  duration: number
  album?: string
  year?: number
  bitrate?: number
  sampleRate?: number
  channels?: number
}
