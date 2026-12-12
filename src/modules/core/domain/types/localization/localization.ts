// Types
import { Language } from '../language/language'


export type LocalizationDict = {
  readonly albums: string
  readonly blur: string
  readonly glass: string
  readonly language: string
  readonly library: string
  readonly next: string
  readonly pause: string
  readonly play: string
  readonly playlists: string
  readonly previous: string
  readonly seek: string
  readonly shuffle: string
  readonly solid: string
  readonly songs: string
  readonly stop: string
}

export type Localization = {
  readonly language: string
  readonly code: Language
  readonly dict: LocalizationDict
}
