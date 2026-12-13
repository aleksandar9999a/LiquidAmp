// Helpers
import { playerCalls, resetPlayback, setProbeDuration } from '../../../../player/domain/services/playerService/playerServiceMock'

// DataSources
import { demoAlbums, demoSongs } from '../../../data/dataSources/catalogDataSource/catalogDataSource'
import { clearLibraryFiles, seedLibraryFile, setPickedDirectory } from '../../../data/dataSources/libraryFolderDataSource/libraryFolderMock'
import { readLibraryIndex, writeLibraryIndex } from '../../../data/dataSources/libraryIndexDataSource/libraryIndexDataSource'

// Services
import { albumsAtoZ, artistsOf, bookmarkPads, chooseLibraryFolder, libraryState, loadLibrary, recentAlbums, refreshLibrary, searchLibrary, songsAtoZ, songsOfAlbum, songsOfArtist } from './libraryService'

// Types
import { BookmarkFilter } from '../../types/bookmarkFilter/bookmarkFilter'
import { LibraryEntry } from '../../types/libraryEntry/libraryEntry'
import { TopResultKind } from '../../types/topResultKind/topResultKind'

// Third-Party Libs
import { Platform } from 'react-native'


jest.mock('expo-audio', () => {
  const mock = jest.requireActual('../../../../player/domain/services/playerService/playerServiceMock')

  return mock.expoAudioModule()
})

jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('../../../data/dataSources/libraryFolderDataSource/libraryFolderMock')

  return mock.libraryFolderModule()
})

jest.mock('react-native-reanimated', () => {
  const mock = jest.requireActual('../../../../player/data/dataSources/bookmarksDataSource/reanimatedMock')

  return mock.reanimatedModule()
})

const firstMark = { id: 'midnight-drive-1', trackId: 'midnight-drive', position: 3, number: 1, createdAt: 100 }
const secondMark = { id: 'chrome-hearts-1', trackId: 'chrome-hearts', position: 1, number: 1, createdAt: 300 }
const oldMark = { id: 'signal-fade-1', trackId: 'signal-fade', position: 2, number: 1 }
const lostMark = { id: 'missing-1', trackId: 'missing', position: 2, number: 1, createdAt: 400 }
const marks = [firstMark, secondMark, oldMark, lostMark]
const markLabel = 'Mark'
const durationTimeoutMs = 8000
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
  await jest.advanceTimersByTimeAsync(durationTimeoutMs)
  await pending
}

function searchFor(query: string) {
  const pads = bookmarkPads(marks, demoSongs, 'chrome-hearts', BookmarkFilter.All)

  return searchLibrary(query, songsAtoZ(demoSongs), demoAlbums, pads, markLabel)
}

describe('libraryService', () => {
  beforeEach(() => {
    clearLibraryFiles()
    resetPlayback()
    libraryState.localSongs = []
    libraryState.isScanning = false
    libraryState.folderUri = undefined
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('sorts the songs from A to Z', () => {
    const titles = songsAtoZ([...demoSongs].reverse()).map((song) => song.title)

    expect(titles.slice(0, 3)).toEqual(['Afterglow', 'Cassette Summer', 'Chrome Hearts'])
  })

  it('sorts the albums from A to Z', () => {
    expect(albumsAtoZ(demoAlbums)[0].title).toBe('Dial Tone')
  })

  it('shows the four newest albums as recently added', () => {
    expect(recentAlbums(demoAlbums).map((album) => album.title)).toEqual(['Harbor Lights', 'Ultraviolet', 'Low Orbit', 'Tape Hiss'])
  })

  it('finds the songs of an album', () => {
    expect(songsOfAlbum(demoSongs, 'Harbor Lights').map((song) => song.id)).toEqual(['harbor-lights', 'midnight-drive'])
  })

  it('finds the songs of an artist', () => {
    expect(songsOfArtist(demoSongs, 'Low Orbit').map((song) => song.id)).toEqual(['electric-tide', 'signal-fade'])
  })

  it('counts the albums and songs of each artist', () => {
    const neonHarbor = artistsOf(demoSongs).find((artist) => artist.name === 'Neon Harbor')

    expect(neonHarbor).toEqual({ name: 'Neon Harbor', albumCount: 1, songCount: 2, coverSeed: 'Harbor Lights' })
  })

  it('lists the artists from A to Z', () => {
    expect(artistsOf(demoSongs)[0].name).toBe('Aurora Unit')
  })

  it('pairs every bookmark with its song', () => {
    const pads = bookmarkPads(marks, demoSongs, 'chrome-hearts', BookmarkFilter.All)

    expect(pads.map((pad) => pad.track.title)).toEqual(['Midnight Drive', 'Chrome Hearts', 'Signal Fade'])
  })

  it('lights the pads of the playing song', () => {
    const pads = bookmarkPads(marks, demoSongs, 'chrome-hearts', BookmarkFilter.All)

    expect(pads.map((pad) => pad.isLive)).toEqual([false, true, false])
  })

  it('keeps only the playing song for now playing', () => {
    const pads = bookmarkPads(marks, demoSongs, 'chrome-hearts', BookmarkFilter.NowPlaying)

    expect(pads.map((pad) => pad.bookmark.id)).toEqual(['chrome-hearts-1'])
  })

  it('puts the newest dated bookmarks first for recent', () => {
    const pads = bookmarkPads(marks, demoSongs, 'chrome-hearts', BookmarkFilter.Recent)

    expect(pads.map((pad) => pad.bookmark.id)).toEqual(['chrome-hearts-1', 'midnight-drive-1'])
  })

  it('finds the songs whose title or artist matches', () => {
    expect(searchFor('neo').songs.map((hit) => hit.song.title)).toEqual(['Harbor Lights', 'Midnight Drive', 'Neo Tokyo', 'Neon Rain'])
  })

  it('finds the albums whose title or artist matches', () => {
    expect(searchFor('neo').albums.map((hit) => hit.album.title)).toEqual(['Harbor Lights', 'Neon Bloom'])
  })

  it('marks where the query sits in a song title', () => {
    const neonRain = searchFor('neo').songs.find((hit) => hit.song.id === 'neon-rain')

    expect(neonRain?.titleRanges).toEqual([{ start: 0, end: 3 }])
  })

  it('puts the artist that starts with the query on top', () => {
    const topResult = searchFor('neo').topResult

    expect(topResult?.kind).toBe(TopResultKind.Artist)
    expect(topResult?.kind === TopResultKind.Artist ? topResult.hit.artist.name : '').toBe('Neon Harbor')
  })

  it('puts an album on top when no artist starts with the query', () => {
    const topResult = searchFor('ultra').topResult

    expect(topResult?.kind === TopResultKind.Album ? topResult.hit.album.title : '').toBe('Ultraviolet')
  })

  it('puts a song on top when only a song starts with the query', () => {
    const topResult = searchFor('cass').topResult

    expect(topResult?.kind === TopResultKind.Song ? topResult.hit.song.title : '').toBe('Cassette Summer')
  })

  it('ignores case and accents in the query', () => {
    expect(searchFor('CHRÓME').songs.map((hit) => hit.song.id)).toEqual(['chrome-hearts'])
  })

  it('finds a mark by its name', () => {
    expect(searchFor('mark 1').marks.map((hit) => hit.pad.bookmark.id)).toEqual(['midnight-drive-1', 'chrome-hearts-1', 'signal-fade-1'])
  })

  it('finds a mark by the song it sits in', () => {
    expect(searchFor('signal').marks.map((hit) => hit.name)).toEqual(['Mark 1'])
  })

  it('finds nothing for a blank query', () => {
    const results = searchFor('   ')

    expect([results.songs.length, results.albums.length, results.artists.length, results.marks.length]).toEqual([0, 0, 0, 0])
    expect(results.topResult).toBeUndefined()
  })

  it('loads songs from the index', () => {
    writeLibraryIndex({ entries: [drive] })

    loadLibrary()

    expect(libraryState.localSongs[0]).toMatchObject({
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
    seedLibraryFile('document/Ada - Zed.mp3', songSize)
    setProbeDuration('document/Ada - Zed.mp3', drive.duration)

    await settle(refreshLibrary())

    expect(libraryState.localSongs[0]).toMatchObject({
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

    expect(libraryState.localSongs).toEqual([])
    expect(readLibraryIndex().entries).toEqual([])
  })

  it('drops an entry whose file is gone', async () => {
    writeLibraryIndex({ entries: [knownSong] })

    await refreshLibrary()

    expect(libraryState.localSongs).toEqual([])
  })

  it('keeps addedAt for a resized file', async () => {
    jest.useFakeTimers()
    jest.setSystemTime(addedAt)
    writeLibraryIndex({ entries: [knownSong] })
    seedLibraryFile(songUri, resizedSong)
    setProbeDuration(songUri, drive.duration)

    await settle(refreshLibrary())

    expect(libraryState.localSongs[0]?.addedAt).toBe(keptAt)
    expect(libraryState.localSongs[0]?.duration).toBe(drive.duration)
  })

  it('does not probe a known file again', async () => {
    writeLibraryIndex({ entries: [knownSong] })
    seedLibraryFile(songUri, songSize)
    setProbeDuration(songUri, drive.duration)

    await refreshLibrary()

    expect(playerCalls().createdSources).toHaveLength(0)
    expect(libraryState.localSongs[0]?.duration).toBe(knownSong.duration)
  })

  it('does not start a second scan while one runs', async () => {
    jest.useFakeTimers()
    seedLibraryFile(songUri, songSize)
    setProbeDuration(songUri, drive.duration)
    const first = refreshLibrary()
    const second = refreshLibrary()

    await settle(first)
    await second

    expect(playerCalls().createdSources).toHaveLength(1)
  })

  it('saves the picked folder on Android', async () => {
    jest.replaceProperty(Platform, 'OS', 'android')

    jest.useFakeTimers()
    setPickedDirectory('content://music')
    seedLibraryFile('content://music/Song.mp3', songSize)
    setProbeDuration('content://music/Song.mp3', drive.duration)

    await settle(chooseLibraryFolder())

    expect(libraryState.folderUri).toBe('content://music')
    expect(readLibraryIndex().folderUri).toBe('content://music')
    expect(libraryState.localSongs[0]?.title).toBe('Song')
  })
})
