// Modules
import { MatchRange, Track } from '@/core'
import { Bookmark, durationOf } from '@/player'

// Helpers
import { matchRanges } from '../../../helpers/matchRanges/matchRanges'
import { titleFromFileName } from '../../../helpers/titleFromFileName/titleFromFileName'

// DataSources
import { libraryState } from '../../../data/dataSources/catalogDataSource/catalogDataSource'
import { libraryRoot, listAudioFiles, pickLibraryFolder, uriFor } from '../../../data/dataSources/libraryFolderDataSource/libraryFolderDataSource'
import { readLibraryIndex, writeLibraryIndex } from '../../../data/dataSources/libraryIndexDataSource/libraryIndexDataSource'

// Types
import { Album } from '../../types/album/album'
import { Artist } from '../../types/artist/artist'
import { BookmarkFilter } from '../../types/bookmarkFilter/bookmarkFilter'
import { BookmarkPad } from '../../types/bookmarkPad/bookmarkPad'
import { LibraryEntry } from '../../types/libraryEntry/libraryEntry'
import { LibraryIndex } from '../../types/libraryIndex/libraryIndex'
import { AlbumHit, ArtistHit, MarkHit, SearchResults, SongHit, TopResult } from '../../types/searchResults/searchResults'
import { TopResultKind } from '../../types/topResultKind/topResultKind'

// Third-Party Libs
import { Platform } from 'react-native'


export { libraryState }

const recentAlbumCount = 4
const recentBookmarkCount = 6

const byTitle = (first: { title: string }, second: { title: string }) => {
  return first.title.localeCompare(second.title)
}

const albumIdSeparator = '\u0000'

function addedAtOf(song: Track) {
  // eslint-disable-next-line no-restricted-syntax -- A time of 0 is still a saved date.
  if (song.addedAt !== undefined) {
    return song.addedAt
  }

  return 0
}

function albumId(title: string, artist: string) {
  return `${title}${albumIdSeparator}${artist}`
}

export function albumsOf(songs: readonly Track[]): Album[] {
  const albums: Album[] = []

  songs.forEach((song) => {
    const title = song.album

    if (!title) {
      return
    }

    const id = albumId(title, song.artist)
    const existing = albums.find((album) => album.id === id)
    const addedAt = addedAtOf(song)

    if (!existing) {
      const album: Album = {
        id,
        title,
        artist: song.artist,
        addedAt,
      }

      // eslint-disable-next-line no-restricted-syntax -- Year 0 would still be a year.
      if (song.year !== undefined) {
        album.year = song.year
      }

      albums.push(album)

      return
    }

    if (addedAt > existing.addedAt) {
      existing.addedAt = addedAt
    }

    // eslint-disable-next-line no-restricted-syntax -- Year 0 would still be a year.
    if (existing.year === undefined && song.year !== undefined) {
      existing.year = song.year
    }
  })

  return albums
}

export function songsAtoZ(songs: readonly Track[]) {
  return [...songs].sort(byTitle)
}

export function albumsAtoZ(albums: readonly Album[]) {
  return [...albums].sort(byTitle)
}

export function recentAlbums(albums: readonly Album[]) {
  return [...albums].sort((first, second) => second.addedAt - first.addedAt).slice(0, recentAlbumCount)
}

export function songsOfAlbum(songs: readonly Track[], albumTitle: string) {
  return songs.filter((song) => song.album === albumTitle)
}

export function songsOfArtist(songs: readonly Track[], artist: string) {
  return songs.filter((song) => song.artist === artist)
}

export function artistsOf(songs: readonly Track[]): Artist[] {
  const names = [...new Set(songs.map((song) => song.artist))].sort((first, second) => first.localeCompare(second))

  return names.map((name) => {
    const artistSongs = songsOfArtist(songs, name)
    const albumTitles = new Set(artistSongs.map((song) => song.album ?? song.title))

    return {
      name,
      albumCount: albumTitles.size,
      songCount: artistSongs.length,
      coverSeed: artistSongs[0].album ?? artistSongs[0].id,
    }
  })
}

export function bookmarkPads(bookmarks: readonly Bookmark[], songs: readonly Track[], currentTrackId: string, filter: BookmarkFilter) {
  const pads: BookmarkPad[] = []

  bookmarks.forEach((bookmark) => {
    const track = songs.find((song) => song.id === bookmark.trackId)

    if (track) {
      pads.push({ bookmark, track, isLive: track.id === currentTrackId })
    }
  })

  if (filter === BookmarkFilter.NowPlaying) {
    return pads.filter((pad) => pad.isLive)
  }

  if (filter === BookmarkFilter.Recent) {
    return pads
      // eslint-disable-next-line no-restricted-syntax -- A time of 0 is still a saved mark.
      .filter((pad) => pad.bookmark.createdAt !== undefined)
      .sort((first, second) => (second.bookmark.createdAt ?? 0) - (first.bookmark.createdAt ?? 0))
      .slice(0, recentBookmarkCount)
  }

  return pads
}

const startsWithQuery = (ranges: MatchRange[]) => {
  return ranges.some((range) => range.start === 0)
}

function pickTopResult(artists: ArtistHit[], albums: AlbumHit[], songs: SongHit[]): TopResult | undefined {
  const leadingArtist = artists.find((hit) => startsWithQuery(hit.nameRanges))
  const leadingAlbum = albums.find((hit) => startsWithQuery(hit.titleRanges))
  const leadingSong = songs.find((hit) => startsWithQuery(hit.titleRanges))

  if (leadingArtist) {
    return { kind: TopResultKind.Artist, hit: leadingArtist }
  }

  if (leadingAlbum) {
    return { kind: TopResultKind.Album, hit: leadingAlbum }
  }

  if (leadingSong) {
    return { kind: TopResultKind.Song, hit: leadingSong }
  }

  if (artists.length > 0) {
    return { kind: TopResultKind.Artist, hit: artists[0] }
  }

  if (albums.length > 0) {
    return { kind: TopResultKind.Album, hit: albums[0] }
  }

  if (songs.length > 0) {
    return { kind: TopResultKind.Song, hit: songs[0] }
  }

  return undefined
}

export function searchLibrary(query: string, songs: readonly Track[], albums: readonly Album[], pads: readonly BookmarkPad[], markLabel: string): SearchResults {
  const songHits = songs
    .map((song) => ({ song, titleRanges: matchRanges(song.title, query), artistRanges: matchRanges(song.artist, query) }))
    .filter((hit) => hit.titleRanges.length > 0 || hit.artistRanges.length > 0)
  const albumHits = albums
    .map((album) => ({ album, titleRanges: matchRanges(album.title, query), artistRanges: matchRanges(album.artist, query) }))
    .filter((hit) => hit.titleRanges.length > 0 || hit.artistRanges.length > 0)
  const artistHits = artistsOf(songs)
    .map((artist) => ({ artist, nameRanges: matchRanges(artist.name, query) }))
    .filter((hit) => hit.nameRanges.length > 0)
  const markHits: MarkHit[] = pads
    .map((pad) => ({ pad, name: `${markLabel} ${pad.bookmark.number}` }))
    .filter((hit) => [hit.name, hit.pad.track.title, hit.pad.track.artist].some((text) => matchRanges(text, query).length > 0))

  return {
    topResult: pickTopResult(artistHits, albumHits, songHits),
    songs: songHits,
    albums: albumHits,
    artists: artistHits,
    marks: markHits,
  }
}

function trackOf(entry: LibraryEntry): Track {
  const track: Track = {
    id: entry.path,
    title: entry.title,
    artist: entry.artist,
    uri: uriFor(entry.path),
    duration: entry.duration,
    addedAt: entry.addedAt,
  }

  if (entry.album) {
    track.album = entry.album
  }

  if (entry.year) {
    track.year = entry.year
  }

  return track
}

export function loadLibrary() {
  const index = readLibraryIndex()

  libraryState.songs = index.entries.map(trackOf)
  libraryState.folderUri = index.folderUri
}

export async function refreshLibrary() {
  if (libraryState.isScanning) {
    return
  }

  libraryState.isScanning = true

  try {
    const stored = readLibraryIndex()
    const root = libraryRoot(stored.folderUri)

    if (!root) {
      return
    }

    const previousByPath = new Map(stored.entries.map((entry) => [entry.path, entry]))
    const nextEntries: LibraryEntry[] = []

    for (const file of listAudioFiles(root)) {
      const existing = previousByPath.get(file.path)

      if (existing && existing.size === file.size) {
        nextEntries.push(existing)

        continue
      }

      const duration = await durationOf(uriFor(file.path))

      if (!duration) {
        continue
      }

      const names = titleFromFileName(file.name)
      const entry: LibraryEntry = {
        path: file.path,
        title: names.title,
        artist: names.artist,
        duration,
        size: file.size,
        addedAt: existing ? existing.addedAt : Date.now(),
      }

      nextEntries.push(entry)
    }

    const nextIndex: LibraryIndex = {
      entries: nextEntries,
    }

    if (stored.folderUri) {
      nextIndex.folderUri = stored.folderUri
    }

    writeLibraryIndex(nextIndex)
    libraryState.songs = nextEntries.map(trackOf)
    libraryState.folderUri = stored.folderUri
  } finally {
    libraryState.isScanning = false
  }
}

export async function chooseLibraryFolder() {
  if (Platform.OS === 'android') {
    const folderUri = await pickLibraryFolder()

    if (!folderUri) {
      return
    }

    const index = readLibraryIndex()

    index.folderUri = folderUri
    writeLibraryIndex(index)
    libraryState.folderUri = folderUri
  }

  await refreshLibrary()
}
