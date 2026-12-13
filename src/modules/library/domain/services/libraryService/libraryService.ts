// Modules
import { MatchRange, Track } from '@/core'
import { Bookmark, durationOf } from '@/player'

// Helpers
import { matchRanges } from '../../../helpers/matchRanges/matchRanges'
import { titleFromFileName } from '../../../helpers/titleFromFileName/titleFromFileName'

// DataSources
import { libraryState } from '../../../data/dataSources/catalogDataSource/catalogDataSource'
import { artworkFileUri, artworkNameFor, cacheArtwork, hasCachedArtwork, libraryRoot, listAudioFiles, pickLibraryFolder, uriFor } from '../../../data/dataSources/libraryFolderDataSource/libraryFolderDataSource'
import { readLibraryIndex, writeLibraryIndex } from '../../../data/dataSources/libraryIndexDataSource/libraryIndexDataSource'
import { readTrackTags } from '../../../data/dataSources/trackTagsDataSource/trackTagsDataSource'

// Types
import { Album } from '../../types/album/album'
import { AudioFile } from '../../types/audioFile/audioFile'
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

let libraryWatch: { remove: () => void } | undefined
let ignoreWatchUntil = 0
let hasPendingRefresh = false

const recentAlbumCount = 4
const recentBookmarkCount = 6
const bitsPerByte = 8
const bitsPerKilobit = 1000
const currentTagsVersion = 1
const ownWriteQuietMs = 500
const contentScheme = 'content://'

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

      if (song.artworkUri) {
        album.artworkUri = song.artworkUri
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

    if (!existing.artworkUri && song.artworkUri) {
      existing.artworkUri = song.artworkUri
    }
  })

  return albums
}

export function songsAtoZ(songs: readonly Track[]) {
  return [...songs].sort(byTitle)
}

export function songsNewest(songs: readonly Track[]) {
  return [...songs].sort((first, second) => addedAtOf(second) - addedAtOf(first))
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
    const coverSong = artistSongs.find((song) => song.artworkUri)
    const artist: Artist = {
      name,
      albumCount: albumTitles.size,
      songCount: artistSongs.length,
      coverSeed: artistSongs[0].album ?? artistSongs[0].id,
    }

    if (coverSong?.artworkUri) {
      artist.artworkUri = coverSong.artworkUri
    }

    return artist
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

  if (entry.bitrate) {
    track.bitrate = entry.bitrate
  }

  if (entry.sampleRate) {
    track.sampleRate = entry.sampleRate
  }

  if (entry.channels) {
    track.channels = entry.channels
  }

  if (entry.artworkName) {
    track.artworkUri = artworkFileUri(entry.artworkName)
  }

  return track
}

function bitrateOf(size: number, duration: number) {
  return Math.round((size * bitsPerByte) / duration / bitsPerKilobit)
}

function textOr(tag: string | undefined, fallback: string) {
  if (tag) {
    return tag
  }

  return fallback
}

function canKeep(existing: LibraryEntry | undefined, size: number): existing is LibraryEntry {
  if (!existing || existing.size !== size) {
    return false
  }

  // A missing tags version is older than this reader. Zero would still be a saved version.
  const version = existing.tagsVersion ?? 0

  if (version < currentTagsVersion) {
    return false
  }

  if (existing.artworkName && !hasCachedArtwork(existing.artworkName)) {
    return false
  }

  return true
}

async function entryFromFile(file: AudioFile, existing: LibraryEntry | undefined) {
  let duration = 0

  if (existing && existing.size === file.size) {
    duration = existing.duration
  } else {
    const probed = await durationOf(uriFor(file.path))

    if (!probed) {
      return undefined
    }

    duration = probed
  }

  const tags = await readTrackTags(uriFor(file.path))
  const names = titleFromFileName(file.name)
  const entry: LibraryEntry = {
    path: file.path,
    title: textOr(tags.title, names.title),
    artist: textOr(tags.artist, names.artist),
    duration,
    size: file.size,
    addedAt: existing ? existing.addedAt : Date.now(),
    bitrate: bitrateOf(file.size, duration),
    tagsVersion: currentTagsVersion,
  }

  if (tags.album) {
    entry.album = tags.album
  }

  // eslint-disable-next-line no-restricted-syntax -- Year 0 would still be a year.
  if (tags.year !== undefined) {
    entry.year = tags.year
  }

  if (tags.sampleRate) {
    entry.sampleRate = tags.sampleRate
  }

  if (tags.channels) {
    entry.channels = tags.channels
  }

  if (tags.artwork) {
    const name = artworkNameFor(file.path, tags.artwork.mimeType)

    cacheArtwork(name, tags.artwork.bytes)
    entry.artworkName = name
  }

  return entry
}

function stopLibraryWatch() {
  if (!libraryWatch) {
    return
  }

  libraryWatch.remove()
  libraryWatch = undefined
}

function onLibraryChanged() {
  if (Date.now() < ignoreWatchUntil) {
    return
  }

  if (libraryState.isScanning) {
    hasPendingRefresh = true

    return
  }

  refreshLibrary().catch(() => {
    return undefined
  })
}

function watchLibrary() {
  stopLibraryWatch()
  ignoreWatchUntil = 0

  const root = libraryRoot(libraryState.folderUri)

  // expo-file-system rejects a content URI, and that throw runs at startup.
  if (!root || root.uri.startsWith(contentScheme)) {
    return
  }

  try {
    libraryWatch = root.watch(onLibraryChanged)
  } catch {
    libraryWatch = undefined
  }
}

export function loadLibrary() {
  const index = readLibraryIndex()

  libraryState.songs = index.entries.map(trackOf)
  libraryState.folderUri = index.folderUri
  watchLibrary()
}

export async function refreshLibrary() {
  if (libraryState.isScanning) {
    return
  }

  libraryState.isScanning = true
  hasPendingRefresh = false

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

      if (canKeep(existing, file.size)) {
        nextEntries.push(existing)

        continue
      }

      const entry = await entryFromFile(file, existing)

      if (entry) {
        nextEntries.push(entry)
      }
    }

    const nextIndex: LibraryIndex = {
      entries: nextEntries,
    }

    if (stored.folderUri) {
      nextIndex.folderUri = stored.folderUri
    }

    // The index write sits in the watched folder, so its own echo must not scan again.
    ignoreWatchUntil = Date.now() + ownWriteQuietMs
    writeLibraryIndex(nextIndex)
    libraryState.songs = nextEntries.map(trackOf)
    libraryState.folderUri = stored.folderUri
  } finally {
    libraryState.isScanning = false
  }

  if (!hasPendingRefresh) {
    return
  }

  hasPendingRefresh = false
  await refreshLibrary()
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

  watchLibrary()
  await refreshLibrary()
}
