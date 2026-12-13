// Modules
import { MatchRange, Track } from '@/core'
import { Album } from '../album/album'
import { Artist } from '../artist/artist'
import { BookmarkPad } from '../bookmarkPad/bookmarkPad'
import { TopResultKind } from '../topResultKind/topResultKind'


export type SongHit = {
  song: Track
  titleRanges: MatchRange[]
  artistRanges: MatchRange[]
}

export type AlbumHit = {
  album: Album
  titleRanges: MatchRange[]
  artistRanges: MatchRange[]
}

export type ArtistHit = {
  artist: Artist
  nameRanges: MatchRange[]
}

export type MarkHit = {
  pad: BookmarkPad
  name: string
}

export type TopResult =
  | { kind: TopResultKind.Artist, hit: ArtistHit }
  | { kind: TopResultKind.Album, hit: AlbumHit }
  | { kind: TopResultKind.Song, hit: SongHit }

export type SearchResults = {
  topResult?: TopResult
  songs: SongHit[]
  albums: AlbumHit[]
  artists: ArtistHit[]
  marks: MarkHit[]
}
