export type TrackTags = {
  title?: string
  artist?: string
  album?: string
  year?: number
  sampleRate?: number
  channels?: number
  artwork?: {
    mimeType: string
    bytes: Uint8Array
  }
  duration?: number
}
