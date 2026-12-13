// Modules
import { Track } from '@/core'

// DataSources
import { clearPlaylistFiles } from '../../../data/dataSources/playlistsDataSource/playlistsFileMock'
import { readPlaylists, writePlaylists } from '../../../data/dataSources/playlistsDataSource/playlistsDataSource'

// Services
import { addTracks, createPlaylist, deletePlaylist, loadPlaylists, mosaicSeeds, moveTrack, playlistById, playlistLength, playlistProgress, playlistsState, removeTrackAt, renamePlaylist, resolvePlaylist, sortedPlaylists } from './playlistsService'

// Types
import { Playlist } from '../../types/playlist/playlist'
import { PlaylistSort } from '../../types/playlistSort/playlistSort'


const tone = (id: string, title: string, artist: string, album: string, duration: number): Track => {
  return {
    id,
    title,
    artist,
    album,
    uri: `file:///${id}.mp3`,
    duration,
  }
}

const nightDrive: Playlist = {
  id: 'night-drive',
  name: 'Night Drive',
  editedAt: 4,
  tracks: [
    tone('afterglow', 'Afterglow', 'Velvet Static', 'Velvet Rooms', 8),
    tone('overdrive', 'Overdrive', 'Kilowatt Kids', 'Overdrive', 8),
    tone('midnight-drive', 'Midnight Drive', 'Neon Harbor', 'Harbor Lights', 6),
    tone('chrome-hearts', 'Chrome Hearts', 'Mira Sol', 'Ultraviolet', 8),
    tone('fill-1', 'Fill 1', 'Ada', 'Fill', 1),
    tone('fill-2', 'Fill 2', 'Ada', 'Fill', 1),
    tone('fill-3', 'Fill 3', 'Ada', 'Fill', 1),
    tone('fill-4', 'Fill 4', 'Ada', 'Fill', 1),
    tone('fill-5', 'Fill 5', 'Ada', 'Fill', 1),
    tone('fill-6', 'Fill 6', 'Ada', 'Fill', 1),
    tone('fill-7', 'Fill 7', 'Ada', 'Fill', 1),
    tone('fill-8', 'Fill 8', 'Ada', 'Fill', 1),
    tone('fill-9', 'Fill 9', 'Ada', 'Fill', 1),
    tone('fill-10', 'Fill 10', 'Ada', 'Fill', 1),
  ],
}

const focusLoops: Playlist = {
  id: 'focus-loops',
  name: 'Focus Loops',
  editedAt: 1,
  tracks: [
    tone('northern-lights', 'Northern Lights', 'Aurora Unit', 'Polar Night', 10),
    tone('solar-wind', 'Solar Wind', 'Aurora Unit', 'Polar Night', 6),
    tone('signal-fade', 'Signal Fade', 'Low Orbit', 'Low Orbit', 10),
    tone('rewind', 'Rewind', 'The Tapedecks', 'Tape Hiss', 8),
    tone('velvet-rooms', 'Velvet Rooms', 'Velvet Static', 'Velvet Rooms', 6),
  ],
}

const playlists = [
  nightDrive,
  focusLoops,
  { id: 'gym-overdrive', name: 'Gym Overdrive', tracks: [], editedAt: 2 },
]

const savedAt = 1_700_000_000_000

const sortLists: Playlist[] = [
  { id: 'bravo', name: 'Bravo', tracks: [], editedAt: 5 },
  { id: 'alpha', name: 'Alpha', tracks: [], editedAt: 1 },
]

jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('../../../data/dataSources/playlistsDataSource/playlistsFileMock')

  return mock.playlistsFileModule()
})

jest.mock('react-native-reanimated', () => {
  const mock = jest.requireActual('../../../../player/data/dataSources/bookmarksDataSource/reanimatedMock')

  return mock.reanimatedModule()
})

describe('playlistsService', () => {
  beforeEach(() => {
    clearPlaylistFiles()
    playlistsState.playlists = []
    jest.spyOn(Date, 'now').mockReturnValue(savedAt)
  })

  afterEach(() => {
    playlistsState.playlists = []
    clearPlaylistFiles()
    jest.restoreAllMocks()
  })

  it('adds up the length of every song', () => {
    expect(playlistLength(focusLoops)).toBe(10 + 6 + 10 + 8 + 6)
  })

  it('builds the mosaic from four different album covers', () => {
    expect(mosaicSeeds(nightDrive)).toEqual([
      { seed: 'Velvet Rooms' },
      { seed: 'Overdrive' },
      { seed: 'Harbor Lights' },
      { seed: 'Ultraviolet' },
    ])
  })

  it('repeats covers when a playlist has fewer than four albums', () => {
    const tinyList = { ...nightDrive, tracks: nightDrive.tracks.slice(0, 2) }

    expect(mosaicSeeds(tinyList)).toEqual([
      { seed: 'Velvet Rooms' },
      { seed: 'Overdrive' },
      { seed: 'Velvet Rooms' },
      { seed: 'Overdrive' },
    ])
  })

  it('uses a song cover on the mosaic', () => {
    const playlist = {
      ...nightDrive,
      tracks: [{ ...nightDrive.tracks[0], artworkUri: 'file:///cover.jpg' }],
    }

    expect(mosaicSeeds(playlist)[0]).toEqual({ seed: 'Velvet Rooms', uri: 'file:///cover.jpg' })
  })

  it('leaves the mosaic empty for an empty playlist', () => {
    expect(mosaicSeeds({ ...nightDrive, tracks: [] })).toEqual([])
  })

  it('finds a playlist by id', () => {
    expect(playlistById(playlists, 'gym-overdrive')?.name).toBe('Gym Overdrive')
  })

  it('counts the time across the whole playlist', () => {
    expect(playlistProgress(nightDrive, 'midnight-drive', 2)).toEqual({
      trackNumber: 3,
      trackCount: 14,
      elapsed: 8 + 8 + 2,
      total: playlistLength(nightDrive),
    })
  })

  it('starts at zero when the playing song is not in the playlist', () => {
    expect(playlistProgress(focusLoops, 'midnight-drive', 4)).toEqual({
      trackNumber: 0,
      trackCount: 5,
      elapsed: 0,
      total: playlistLength(focusLoops),
    })
  })

  it('loads playlists from the file', () => {
    const stored = { id: 'road', name: 'Road trip', trackIds: ['alpha'], editedAt: 4 }

    writePlaylists([stored])
    loadPlaylists()

    expect(playlistsState.playlists).toEqual([stored])
  })

  it('creates a playlist and returns its id', () => {
    const id = createPlaylist('Road trip')

    expect(id).toBe(`playlist-${savedAt.toString(36)}`)
    expect(readPlaylists()).toEqual([
      {
        id,
        name: 'Road trip',
        trackIds: [],
        editedAt: savedAt,
      },
    ])
  })

  it('renames a playlist and saves the edit', () => {
    const id = createPlaylist('Road trip')
    const editedAt = savedAt + 1000

    jest.spyOn(Date, 'now').mockReturnValue(editedAt)
    renamePlaylist(id, 'Sunday drive')

    expect(readPlaylists()).toEqual([
      {
        id,
        name: 'Sunday drive',
        trackIds: [],
        editedAt,
      },
    ])
  })

  it('deletes a playlist and saves the file', () => {
    const id = createPlaylist('Road trip')

    deletePlaylist(id)

    expect(playlistsState.playlists).toEqual([])
    expect(readPlaylists()).toEqual([])
  })

  it('adds songs to a playlist', () => {
    const id = createPlaylist('Road trip')
    const editedAt = savedAt + 1000

    jest.spyOn(Date, 'now').mockReturnValue(editedAt)
    addTracks(id, ['alpha', 'bravo'])

    expect(readPlaylists()[0]?.trackIds).toEqual(['alpha', 'bravo'])
    expect(readPlaylists()[0]?.editedAt).toBe(editedAt)
  })

  it('skips a song that is already in the playlist', () => {
    const id = createPlaylist('Road trip')

    addTracks(id, ['alpha'])
    jest.spyOn(Date, 'now').mockReturnValue(savedAt + 1000)
    addTracks(id, ['alpha', 'alpha'])

    expect(readPlaylists()[0]?.trackIds).toEqual(['alpha'])
    expect(readPlaylists()[0]?.editedAt).toBe(savedAt)
  })

  it('removes the song at an index', () => {
    const id = createPlaylist('Road trip')
    const editedAt = savedAt + 1000

    addTracks(id, ['alpha', 'bravo', 'chrome'])
    jest.spyOn(Date, 'now').mockReturnValue(editedAt)
    removeTrackAt(id, 1)

    expect(readPlaylists()[0]?.trackIds).toEqual(['alpha', 'chrome'])
    expect(readPlaylists()[0]?.editedAt).toBe(editedAt)
  })

  it('keeps the songs when the index is outside the playlist', () => {
    const id = createPlaylist('Road trip')

    addTracks(id, ['alpha'])
    removeTrackAt(id, 3)

    expect(readPlaylists()[0]?.trackIds).toEqual(['alpha'])
  })

  it('moves a song to another index', () => {
    const id = createPlaylist('Road trip')
    const editedAt = savedAt + 1000

    addTracks(id, ['alpha', 'bravo', 'chrome'])
    jest.spyOn(Date, 'now').mockReturnValue(editedAt)
    moveTrack(id, 2, 0)

    expect(readPlaylists()[0]?.trackIds).toEqual(['chrome', 'alpha', 'bravo'])
    expect(readPlaylists()[0]?.editedAt).toBe(editedAt)
  })

  it('does nothing when the playlist id is unknown', () => {
    addTracks('missing', ['alpha'])

    expect(readPlaylists()).toEqual([])
  })

  it('skips a song that is no longer in the library', () => {
    const stored = {
      id: 'road',
      name: 'Road trip',
      trackIds: ['alpha', 'gone'],
      editedAt: 3,
    }
    const songs = [tone('alpha', 'Alpha', 'Ada', 'First', 4)]

    expect(resolvePlaylist(stored, songs).tracks.map((track) => track.id)).toEqual(['alpha'])
  })

  it('orders playlists by most recently edited', () => {
    expect(sortedPlaylists(sortLists, PlaylistSort.Recent).map((playlist) => playlist.id)).toEqual(['bravo', 'alpha'])
  })

  it('orders playlists by name', () => {
    expect(sortedPlaylists(sortLists, PlaylistSort.Name).map((playlist) => playlist.id)).toEqual(['alpha', 'bravo'])
  })
})
