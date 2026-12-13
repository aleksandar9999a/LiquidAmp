// Types
import { Language } from '../language/language'


export type LocalizationDict = {
  readonly aToZ: string
  readonly add: string
  readonly addFiles: string
  readonly addMusicHintAndroid: string
  readonly addMusicHintIos: string
  readonly album: string
  readonly albumMany: string
  readonly albumOne: string
  readonly albums: string
  readonly all: string
  readonly allPlaylists: string
  readonly artist: string
  readonly artists: string
  readonly back: string
  readonly balance: string
  readonly blur: string
  readonly bookmarkShort: string
  readonly bookmarks: string
  readonly edit: string
  readonly fullScreen: string
  readonly jump: string
  readonly glass: string
  readonly language: string
  readonly library: string
  readonly libraryEmpty: string
  readonly list: string
  readonly mark: string
  readonly marks: string
  readonly mediaLibrary: string
  readonly misc: string
  readonly mono: string
  readonly more: string
  readonly newPlaylist: string
  readonly newPlaylistHint: string
  readonly next: string
  readonly noAlbums: string
  readonly noArtists: string
  readonly noBookmarks: string
  readonly noResults: string
  readonly nothingPlaying: string
  readonly nowPlaying: string
  readonly openFiles: string
  readonly openPlayer: string
  readonly pause: string
  readonly play: string
  readonly player: string
  readonly playlist: string
  readonly playlists: string
  readonly playlistsEmpty: string
  readonly previous: string
  readonly recent: string
  readonly recentlyAdded: string
  readonly remove: string
  readonly repeat: string
  readonly scanning: string
  readonly search: string
  readonly searchHint: string
  readonly searchPlaceholder: string
  readonly seeAll: string
  readonly seek: string
  readonly select: string
  readonly shuffle: string
  readonly solid: string
  readonly song: string
  readonly songMany: string
  readonly songOne: string
  readonly songs: string
  readonly sort: string
  readonly stereo: string
  readonly stop: string
  readonly timeMode: string
  readonly topResult: string
  readonly trackShort: string
  readonly unknownArtist: string
  readonly upNext: string
  readonly volume: string
}

export type Localization = {
  readonly language: string
  readonly code: Language
  readonly dict: LocalizationDict
}
