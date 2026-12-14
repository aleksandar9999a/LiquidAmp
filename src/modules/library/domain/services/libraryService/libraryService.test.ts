// Modules
import { Track } from '@/core'

// Helpers
import { resetPlayback } from '../../../../player/domain/services/playerService/playerServiceMock'

// DataSources
import { clearLibraryFiles, dropLibraryFile, emitLibraryWatch, fileOpenCount, seedLibraryBytes, seedLibraryFile, setPickedDirectory, watchedPaths } from '../../../data/dataSources/libraryFolderDataSource/libraryFolderMock'
import { readLibraryIndex, writeLibraryIndex } from '../../../data/dataSources/libraryIndexDataSource/libraryIndexDataSource'

// Services
import { albumsAtoZ, albumsOf, artistsOf, bookmarkPads, chooseLibraryFolder, libraryState, loadLibrary, recentAlbums, refreshLibrary, searchLibrary, songsAtoZ, songsNewest, songsOfAlbum, songsOfArtist } from './libraryService'

// Types
import { Album } from '../../types/album/album'
import { BookmarkFilter } from '../../types/bookmarkFilter/bookmarkFilter'
import { LibraryEntry } from '../../types/libraryEntry/libraryEntry'
import { TopResultKind } from '../../types/topResultKind/topResultKind'

// Third-Party Libs
import { Platform } from 'react-native'


jest.mock('react-native-audio-api', () => {
  const mock = jest.requireActual(
    '../../../../player/domain/services/playerService/playerServiceMock',
  )

  return mock.audioApiModule()
})

jest.mock('expo-file-system', () => {
  const mock = jest.requireActual(
    '../../../data/dataSources/libraryFolderDataSource/libraryFolderMock',
  )

  return mock.libraryFolderModule()
})

const firstMark = {
  id: 'midnight-drive-1',
  trackId: 'midnight-drive',
  position: 3,
  number: 1,
  createdAt: 100,
}
const secondMark = {
  id: 'chrome-hearts-1',
  trackId: 'chrome-hearts',
  position: 1,
  number: 1,
  createdAt: 300,
}
const oldMark = { id: 'signal-fade-1', trackId: 'signal-fade', position: 2, number: 1 }
const lostMark = { id: 'missing-1', trackId: 'missing', position: 2, number: 1, createdAt: 400 }
const marks = [firstMark, secondMark, oldMark, lostMark]
const markLabel = 'Mark'

const catalogSong = (id: string, title: string, artist: string, album: string): Track => {
  return {
    id,
    title,
    artist,
    album,
    uri: `file:///${id}.mp3`,
    duration: 3,
  }
}

const catalogSongs: Track[] = [
  catalogSong('afterglow', 'Afterglow', 'Velvet Static', 'Velvet Rooms'),
  catalogSong('cassette-summer', 'Cassette Summer', 'Parallax Bloom', 'Neon Bloom'),
  catalogSong('chrome-hearts', 'Chrome Hearts', 'Mira Sol', 'Ultraviolet'),
  catalogSong('electric-tide', 'Electric Tide', 'Low Orbit', 'Low Orbit'),
  catalogSong('harbor-lights', 'Harbor Lights', 'Neon Harbor', 'Harbor Lights'),
  catalogSong('midnight-drive', 'Midnight Drive', 'Neon Harbor', 'Harbor Lights'),
  catalogSong('neo-tokyo', 'Neo Tokyo', 'The Modems', 'Dial Tone'),
  catalogSong('neon-rain', 'Neon Rain', 'Kilowatt Kids', 'Overdrive'),
  catalogSong('northern-lights', 'Northern Lights', 'Aurora Unit', 'Polar Night'),
  catalogSong('signal-fade', 'Signal Fade', 'Low Orbit', 'Low Orbit'),
]

const catalogAlbums: Album[] = [
  { id: 'harbor-lights', title: 'Harbor Lights', artist: 'Neon Harbor', year: 2026, addedAt: 6 },
  { id: 'ultraviolet', title: 'Ultraviolet', artist: 'Mira Sol', year: 2025, addedAt: 5 },
  { id: 'low-orbit', title: 'Low Orbit', artist: 'Low Orbit', year: 2024, addedAt: 4 },
  { id: 'tape-hiss', title: 'Tape Hiss', artist: 'The Tapedecks', year: 2021, addedAt: 3 },
  { id: 'neon-bloom', title: 'Neon Bloom', artist: 'Parallax Bloom', year: 2025, addedAt: 2 },
  { id: 'dial-tone', title: 'Dial Tone', artist: 'The Modems', year: 2022, addedAt: 1 },
]
const addedAt = 1_000
const keptAt = 50
const songPath = 'Song.mp3'
const songUri = 'document/Song.mp3'
const songSize = 10
const resizedSong = 20

const drive: LibraryEntry = {
  path: 'Album/Midnight.mp3',
  title: 'Midnight',
  artist: 'Neon Harbor',
  duration: 6,
  size: 1200,
  addedAt: 10,
}

const knownSong: LibraryEntry = {
  path: songPath,
  title: 'Song',
  artist: '',
  duration: 5,
  size: songSize,
  addedAt: keptAt,
}

async function settle(pending: Promise<void>) {
  await pending
}

function sixSecondMpeg() {
  const frames = 250
  const side = new Uint8Array(32)

  return concat([Uint8Array.of(0xff, 0xfb, 0x94, 0x00), side, ascii('Xing'), u32(1), u32(frames)])
}

function concat(parts: Uint8Array[]) {
  const length = parts.reduce((sum, part) => sum + part.byteLength, 0)
  const out = new Uint8Array(length)
  let offset = 0

  parts.forEach((part) => {
    out.set(part, offset)
    offset += part.byteLength
  })

  return out
}

function ascii(text: string) {
  const bytes = new Uint8Array(text.length)

  for (let index = 0; index < text.length; index += 1) {
    bytes[index] = text.charCodeAt(index)
  }

  return bytes
}

function u32(value: number) {
  return Uint8Array.of(
    (value >>> 24) & 0xff,
    (value >>> 16) & 0xff,
    (value >>> 8) & 0xff,
    value & 0xff,
  )
}

function syncsafe(value: number) {
  return Uint8Array.of(
    (value >> 21) & 0x7f,
    (value >> 14) & 0x7f,
    (value >> 7) & 0x7f,
    value & 0x7f,
  )
}

function textFrame(id: string, text: string) {
  const body = concat([Uint8Array.of(3), ascii(text)])

  return concat([ascii(id), u32(body.byteLength), Uint8Array.of(0, 0), body])
}

function id3(frames: Uint8Array) {
  return concat([ascii('ID3'), Uint8Array.of(3, 0, 0), syncsafe(frames.byteLength), frames])
}

function id3Title(title: string, artist: string, album: string) {
  return id3(
    concat([textFrame('TIT2', title), textFrame('TPE1', artist), textFrame('TALB', album)]),
  )
}

function id3Cover(image: Uint8Array) {
  const body = concat([Uint8Array.of(0), ascii('image/jpeg'), Uint8Array.of(0, 3, 0), image])
  const frame = concat([ascii('APIC'), u32(body.byteLength), Uint8Array.of(0, 0), body])

  return id3(frame)
}

function searchFor(query: string) {
  const pads = bookmarkPads(marks, catalogSongs, 'chrome-hearts', BookmarkFilter.All)

  return searchLibrary(query, songsAtoZ(catalogSongs), catalogAlbums, pads, markLabel)
}

describe('libraryService', () => {
  beforeEach(() => {
    clearLibraryFiles()
    resetPlayback()
    libraryState.songs = []
    libraryState.isScanning = false
    libraryState.folderUri = undefined
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('sorts the songs from A to Z', () => {
    const titles = songsAtoZ([...catalogSongs].reverse()).map((song) => song.title)

    expect(titles.slice(0, 3)).toEqual(['Afterglow', 'Cassette Summer', 'Chrome Hearts'])
  })

  it('puts the newest song first', () => {
    const songs = songsNewest([
      { id: 'old', title: 'Old', artist: '', uri: 'file:///old.mp3', duration: 1, addedAt: 1 },
      { id: 'new', title: 'New', artist: '', uri: 'file:///new.mp3', duration: 1, addedAt: 5 },
    ])

    expect(songs.map((song) => song.id)).toEqual(['new', 'old'])
  })

  it('puts songs without a date last', () => {
    const songs = songsNewest([
      { id: 'undated', title: 'Undated', artist: '', uri: 'file:///undated.mp3', duration: 1 },
      {
        id: 'dated',
        title: 'Dated',
        artist: '',
        uri: 'file:///dated.mp3',
        duration: 1,
        addedAt: 2,
      },
    ])

    expect(songs.map((song) => song.id)).toEqual(['dated', 'undated'])
  })

  it('sorts the albums from A to Z', () => {
    expect(albumsAtoZ(catalogAlbums)[0].title).toBe('Dial Tone')
  })

  it('shows the four newest albums as recently added', () => {
    expect(recentAlbums(catalogAlbums).map((album) => album.title)).toEqual([
      'Harbor Lights',
      'Ultraviolet',
      'Low Orbit',
      'Tape Hiss',
    ])
  })

  it('groups songs by album and artist', () => {
    const albums = albumsOf([
      {
        id: 'a',
        title: 'One',
        artist: 'Ada',
        album: 'Harbor',
        uri: 'file:///a.mp3',
        duration: 1,
        addedAt: 1,
        year: 2020,
      },
      {
        id: 'b',
        title: 'Two',
        artist: 'Ada',
        album: 'Harbor',
        uri: 'file:///b.mp3',
        duration: 1,
        addedAt: 4,
        year: 2024,
      },
      {
        id: 'c',
        title: 'Three',
        artist: 'Bea',
        album: 'Harbor',
        uri: 'file:///c.mp3',
        duration: 1,
        addedAt: 3,
        year: 2021,
      },
    ])

    expect(albums.map((album) => `${album.title}:${album.artist}`)).toEqual([
      'Harbor:Ada',
      'Harbor:Bea',
    ])
    expect(albums[0]?.id).not.toBe(albums[1]?.id)
  })

  it('skips songs without an album', () => {
    const albums = albumsOf([
      { id: 'a', title: 'Solo', artist: 'Ada', uri: 'file:///a.mp3', duration: 1, addedAt: 4 },
    ])

    expect(albums).toEqual([])
  })

  it('uses the newest addedAt', () => {
    const albums = albumsOf([
      {
        id: 'a',
        title: 'One',
        artist: 'Ada',
        album: 'Harbor',
        uri: 'file:///a.mp3',
        duration: 1,
        addedAt: 2,
      },
      { id: 'b', title: 'Two', artist: 'Ada', album: 'Harbor', uri: 'file:///b.mp3', duration: 1 },
      {
        id: 'c',
        title: 'Three',
        artist: 'Ada',
        album: 'Harbor',
        uri: 'file:///c.mp3',
        duration: 1,
        addedAt: 9,
      },
    ])

    expect(albums[0]?.addedAt).toBe(9)
  })

  it('keeps the first known year', () => {
    const albums = albumsOf([
      { id: 'a', title: 'One', artist: 'Ada', album: 'Harbor', uri: 'file:///a.mp3', duration: 1 },
      {
        id: 'b',
        title: 'Two',
        artist: 'Ada',
        album: 'Harbor',
        uri: 'file:///b.mp3',
        duration: 1,
        year: 2024,
      },
      {
        id: 'c',
        title: 'Three',
        artist: 'Ada',
        album: 'Harbor',
        uri: 'file:///c.mp3',
        duration: 1,
        year: 1999,
      },
    ])

    expect(albums[0]?.year).toBe(2024)
  })

  it('finds the songs of an album', () => {
    expect(songsOfAlbum(catalogSongs, 'Harbor Lights').map((song) => song.id)).toEqual([
      'harbor-lights',
      'midnight-drive',
    ])
  })

  it('finds the songs of an artist', () => {
    expect(songsOfArtist(catalogSongs, 'Low Orbit').map((song) => song.id)).toEqual([
      'electric-tide',
      'signal-fade',
    ])
  })

  it('counts the albums and songs of each artist', () => {
    const neonHarbor = artistsOf(catalogSongs).find((artist) => artist.name === 'Neon Harbor')

    expect(neonHarbor).toEqual({
      name: 'Neon Harbor',
      albumCount: 1,
      songCount: 2,
      coverSeed: 'Harbor Lights',
    })
  })

  it('lists the artists from A to Z', () => {
    expect(artistsOf(catalogSongs)[0].name).toBe('Aurora Unit')
  })

  it('pairs every bookmark with its song', () => {
    const pads = bookmarkPads(marks, catalogSongs, 'chrome-hearts', BookmarkFilter.All)

    expect(pads.map((pad) => pad.track.title)).toEqual([
      'Midnight Drive',
      'Chrome Hearts',
      'Signal Fade',
    ])
  })

  it('lights the pads of the playing song', () => {
    const pads = bookmarkPads(marks, catalogSongs, 'chrome-hearts', BookmarkFilter.All)

    expect(pads.map((pad) => pad.isLive)).toEqual([false, true, false])
  })

  it('keeps only the playing song for now playing', () => {
    const pads = bookmarkPads(marks, catalogSongs, 'chrome-hearts', BookmarkFilter.NowPlaying)

    expect(pads.map((pad) => pad.bookmark.id)).toEqual(['chrome-hearts-1'])
  })

  it('puts the newest dated bookmarks first for recent', () => {
    const pads = bookmarkPads(marks, catalogSongs, 'chrome-hearts', BookmarkFilter.Recent)

    expect(pads.map((pad) => pad.bookmark.id)).toEqual(['chrome-hearts-1', 'midnight-drive-1'])
  })

  it('finds the songs whose title or artist matches', () => {
    expect(searchFor('neo').songs.map((hit) => hit.song.title)).toEqual([
      'Harbor Lights',
      'Midnight Drive',
      'Neo Tokyo',
      'Neon Rain',
    ])
  })

  it('finds the albums whose title or artist matches', () => {
    expect(searchFor('neo').albums.map((hit) => hit.album.title)).toEqual([
      'Harbor Lights',
      'Neon Bloom',
    ])
  })

  it('marks where the query sits in a song title', () => {
    const neonRain = searchFor('neo').songs.find((hit) => hit.song.id === 'neon-rain')

    expect(neonRain?.titleRanges).toEqual([{ start: 0, end: 3 }])
  })

  it('puts the artist that starts with the query on top', () => {
    const topResult = searchFor('neo').topResult

    expect(topResult?.kind).toBe(TopResultKind.Artist)
    expect(topResult?.kind === TopResultKind.Artist ? topResult.hit.artist.name : '').toBe(
      'Neon Harbor',
    )
  })

  it('puts an album on top when no artist starts with the query', () => {
    const topResult = searchFor('ultra').topResult

    expect(topResult?.kind === TopResultKind.Album ? topResult.hit.album.title : '').toBe(
      'Ultraviolet',
    )
  })

  it('puts a song on top when only a song starts with the query', () => {
    const topResult = searchFor('cass').topResult

    expect(topResult?.kind === TopResultKind.Song ? topResult.hit.song.title : '').toBe(
      'Cassette Summer',
    )
  })

  it('ignores case and accents in the query', () => {
    expect(searchFor('CHRÓME').songs.map((hit) => hit.song.id)).toEqual(['chrome-hearts'])
  })

  it('finds a mark by its name', () => {
    expect(searchFor('mark 1').marks.map((hit) => hit.pad.bookmark.id)).toEqual([
      'midnight-drive-1',
      'chrome-hearts-1',
      'signal-fade-1',
    ])
  })

  it('finds a mark by the song it sits in', () => {
    expect(searchFor('signal').marks.map((hit) => hit.name)).toEqual(['Mark 1'])
  })

  it('finds nothing for a blank query', () => {
    const results = searchFor('   ')

    expect([
      results.songs.length,
      results.albums.length,
      results.artists.length,
      results.marks.length,
    ]).toEqual([0, 0, 0, 0])
    expect(results.topResult).toBeUndefined()
  })

  it('loads songs from the index', () => {
    writeLibraryIndex({ entries: [drive] })

    loadLibrary()

    expect(libraryState.songs[0]).toMatchObject({
      id: drive.path,
      title: drive.title,
      uri: 'document/Album/Midnight.mp3',
      duration: drive.duration,
      addedAt: drive.addedAt,
    })
  })

  it('adds a new file with its duration', async () => {
    jest.useFakeTimers()
    jest.setSystemTime(addedAt)
    seedLibraryBytes('document/Ada - Zed.mp3', sixSecondMpeg())

    await settle(refreshLibrary())

    expect(libraryState.songs[0]).toMatchObject({
      id: 'Ada - Zed.mp3',
      title: 'Zed',
      artist: 'Ada',
      duration: drive.duration,
      addedAt,
      uri: 'document/Ada - Zed.mp3',
    })
  })

  it('leaves out a file without a duration', async () => {
    jest.useFakeTimers()
    seedLibraryFile(songUri, songSize)

    await settle(refreshLibrary())

    expect(libraryState.songs).toEqual([])
    expect(readLibraryIndex().entries).toEqual([])
  })

  it('drops an entry whose file is gone', async () => {
    writeLibraryIndex({ entries: [knownSong] })

    await refreshLibrary()

    expect(libraryState.songs).toEqual([])
  })

  it('keeps addedAt for a resized file', async () => {
    jest.useFakeTimers()
    jest.setSystemTime(addedAt)
    writeLibraryIndex({ entries: [knownSong] })
    seedLibraryBytes(songUri, sixSecondMpeg(), resizedSong)

    await settle(refreshLibrary())

    expect(libraryState.songs[0]?.addedAt).toBe(keptAt)
    expect(libraryState.songs[0]?.duration).toBe(drive.duration)
  })

  it('keeps a saved duration when the size matches', async () => {
    writeLibraryIndex({ entries: [knownSong] })
    seedLibraryFile(songUri, songSize)

    await refreshLibrary()

    expect(libraryState.songs[0]?.duration).toBe(knownSong.duration)
  })

  it('refreshes when the folder changes', async () => {
    loadLibrary()
    seedLibraryBytes(songUri, sixSecondMpeg())

    emitLibraryWatch('document')

    for (let step = 0; step < 10; step += 1) {
      await new Promise<void>((resolve) => {
        setImmediate(resolve)
      })
    }

    expect(libraryState.songs[0]?.id).toBe(songPath)
  })

  it('does not watch on Android before a folder is picked', () => {
    jest.replaceProperty(Platform, 'OS', 'android')

    loadLibrary()

    expect(watchedPaths()).toEqual([])
  })

  it('does not watch an Android content folder', () => {
    jest.replaceProperty(Platform, 'OS', 'android')
    writeLibraryIndex({ entries: [], folderUri: 'content://music' })

    loadLibrary()

    expect(watchedPaths()).toEqual([])
    expect(libraryState.folderUri).toBe('content://music')
  })

  it('ignores the watch event from saving the index', async () => {
    loadLibrary()
    writeLibraryIndex({ entries: [knownSong] })
    seedLibraryFile(songUri, songSize)

    await refreshLibrary()
    const opens = fileOpenCount()

    seedLibraryBytes('document/Ada - Extra.mp3', sixSecondMpeg())
    emitLibraryWatch('document')

    expect(fileOpenCount()).toBe(opens)
    expect(libraryState.songs).toHaveLength(1)
  })

  it('refreshes once more when a change arrives during a scan', async () => {
    seedLibraryBytes(songUri, sixSecondMpeg())
    loadLibrary()
    const pending = refreshLibrary()

    seedLibraryBytes('document/Ada - Later.mp3', sixSecondMpeg())
    emitLibraryWatch('document')
    await settle(pending)

    expect(libraryState.songs.map((song) => song.id).sort()).toEqual(['Ada - Later.mp3', songPath])
  })

  it('does not start a second scan while one runs', async () => {
    seedLibraryFile(songUri, songSize)
    const first = refreshLibrary()
    const second = refreshLibrary()

    await first
    await second

    expect(fileOpenCount()).toBe(1)
  })

  it('lets tags win over the file name', async () => {
    jest.useFakeTimers()
    const path = 'document/Ada - Zed.mp3'

    seedLibraryBytes(
      path,
      concat([id3Title('Real Title', 'Real Artist', 'Real Album'), sixSecondMpeg()]),
    )

    await settle(refreshLibrary())

    expect(libraryState.songs[0]).toMatchObject({
      title: 'Real Title',
      artist: 'Real Artist',
      album: 'Real Album',
    })
  })

  it('computes bitrate from size and duration', async () => {
    jest.useFakeTimers()
    const fileSize = 60000

    seedLibraryBytes(songUri, sixSecondMpeg(), fileSize)

    await settle(refreshLibrary())

    expect(libraryState.songs[0]?.bitrate).toBe(80)
  })

  it('reads an entry from before tags once', async () => {
    writeLibraryIndex({ entries: [knownSong] })
    seedLibraryBytes(songUri, id3Title('Tagged', 'Ada', 'Harbor'), songSize)

    await refreshLibrary()

    expect(libraryState.songs[0]?.title).toBe('Tagged')
    const opens = fileOpenCount()

    await refreshLibrary()

    expect(fileOpenCount()).toBe(opens)
  })

  it('extracts a cover again when the cache file is gone', async () => {
    jest.useFakeTimers()
    const image = Uint8Array.of(0xff, 0xd8, 0xff, 0xd9)
    seedLibraryBytes(songUri, concat([id3Cover(image), sixSecondMpeg()]))

    await settle(refreshLibrary())

    const artworkUri = libraryState.songs[0]?.artworkUri ?? ''

    expect(artworkUri.startsWith('cache/artwork/')).toBe(true)
    dropLibraryFile(artworkUri)
    const opens = fileOpenCount()

    await refreshLibrary()

    expect(fileOpenCount()).toBeGreaterThan(opens)
    expect(libraryState.songs[0]?.artworkUri).toBe(artworkUri)
  })

  it('gives an album the first song cover', () => {
    const albums = albumsOf([
      {
        id: 'a',
        title: 'One',
        artist: 'Ada',
        album: 'Harbor',
        uri: 'file:///a.mp3',
        duration: 1,
        addedAt: 1,
      },
      {
        id: 'b',
        title: 'Two',
        artist: 'Ada',
        album: 'Harbor',
        uri: 'file:///b.mp3',
        duration: 1,
        addedAt: 2,
        artworkUri: 'file:///cover.jpg',
      },
    ])

    expect(albums[0]?.artworkUri).toBe('file:///cover.jpg')
  })

  it('gives an artist the first song cover', () => {
    const artists = artistsOf([
      {
        id: 'a',
        title: 'One',
        artist: 'Ada',
        album: 'Harbor',
        uri: 'file:///a.mp3',
        duration: 1,
        artworkUri: 'file:///cover.jpg',
      },
    ])

    expect(artists[0]?.artworkUri).toBe('file:///cover.jpg')
  })

  it('saves the picked folder on Android', async () => {
    jest.replaceProperty(Platform, 'OS', 'android')

    jest.useFakeTimers()
    setPickedDirectory('content://music')
    seedLibraryBytes('content://music/Song.mp3', sixSecondMpeg())

    await settle(chooseLibraryFolder())

    expect(libraryState.folderUri).toBe('content://music')
    expect(readLibraryIndex().folderUri).toBe('content://music')
    expect(libraryState.songs[0]?.title).toBe('Song')
  })
})
