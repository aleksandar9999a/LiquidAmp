// Modules
import { Track } from '@/core'

// Services
import { libraryState } from '../../../../library/domain/services/libraryService/libraryService'
import { playlistsState } from '../../../domain/services/playlistsService/playlistsService'

// Types
import { Playlist } from '../../../domain/types/playlist/playlist'
import { PlaylistSort } from '../../../domain/types/playlistSort/playlistSort'
import { StoredPlaylist } from '../../../domain/types/storedPlaylist/storedPlaylist'

// Third-Party Libs
import { act, renderHook } from '@testing-library/react-native'

// Hooks
import { usePlaylists } from './usePlaylists'


jest.mock('expo-audio', () => {
  const mock = jest.requireActual('../../../../player/domain/services/playerService/playerServiceMock')

  return mock.expoAudioModule()
})

jest.mock('react-native-reanimated', () => {
  const mock = jest.requireActual('../../../../player/data/dataSources/bookmarksDataSource/reanimatedMock')

  return mock.reanimatedModule()
})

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

const stored: StoredPlaylist[] = [
  { id: 'night-drive', name: 'Night Drive', trackIds: [], editedAt: 4 },
  { id: 'morning-coffee', name: 'Morning Coffee', trackIds: [], editedAt: 3 },
  { id: 'gym-overdrive', name: 'Gym Overdrive', trackIds: [], editedAt: 2 },
  {
    id: 'focus-loops',
    name: 'Focus Loops',
    trackIds: focusLoops.tracks.map((track) => track.id),
    editedAt: 1,
  },
]

describe('usePlaylists', () => {
  beforeEach(() => {
    libraryState.songs = [...focusLoops.tracks]
    libraryState.isScanning = false
    playlistsState.playlists = stored
  })

  afterEach(() => {
    libraryState.songs = []
    libraryState.isScanning = false
    libraryState.folderUri = undefined
    playlistsState.playlists = []
  })

  it('returns every playlist', async () => {
    const { result } = await renderHook(() => usePlaylists())

    expect(result.current.playlists).toHaveLength(4)
  })

  it('finds a playlist by id', async () => {
    const { result } = await renderHook(() => usePlaylists())

    expect(result.current.playlistById('focus-loops')?.name).toBe('Focus Loops')
  })

  it('finds nothing for an unknown id', async () => {
    const { result } = await renderHook(() => usePlaylists())

    expect(result.current.playlistById('missing')).toBeUndefined()
  })

  it('returns the length of Focus Loops', async () => {
    const { result } = await renderHook(() => usePlaylists())
    const playlist = result.current.playlistById('focus-loops')

    if (!playlist) {
      throw new Error('Focus Loops is missing')
    }

    expect(result.current.playlistLength(playlist)).toBe(40)
  })

  it('builds four mosaic seeds for Focus Loops', async () => {
    const { result } = await renderHook(() => usePlaylists())
    const playlist = result.current.playlistById('focus-loops')

    if (!playlist) {
      throw new Error('Focus Loops is missing')
    }

    expect(result.current.mosaicSeeds(playlist)).toEqual([
      { seed: 'Polar Night' },
      { seed: 'Low Orbit' },
      { seed: 'Tape Hiss' },
      { seed: 'Velvet Rooms' },
    ])
  })

  it('counts progress through the current track of Focus Loops', async () => {
    const { result } = await renderHook(() => usePlaylists())
    const playlist = result.current.playlistById('focus-loops')

    if (!playlist) {
      throw new Error('Focus Loops is missing')
    }

    expect(result.current.playlistProgress(playlist, 'signal-fade', 3)).toEqual({
      trackNumber: 3,
      trackCount: 5,
      elapsed: 19,
      total: 40,
    })
  })

  it('resolves playlists against library songs', async () => {
    libraryState.songs = [tone('alpha', 'Alpha', 'Ada', 'First', 4)]
    playlistsState.playlists = [
      { id: 'mix', name: 'Mix', trackIds: ['alpha', 'missing'], editedAt: 5 },
    ]

    const { result } = await renderHook(() => usePlaylists())

    expect(result.current.playlistById('mix')?.tracks.map((track) => track.id)).toEqual(['alpha'])
  })

  it('toggles the sort order', async () => {
    playlistsState.playlists = [
      { id: 'bravo', name: 'Bravo', trackIds: [], editedAt: 2 },
      { id: 'alpha', name: 'Alpha', trackIds: [], editedAt: 1 },
    ]

    const { result } = await renderHook(() => usePlaylists())

    expect(result.current.sort).toBe(PlaylistSort.Recent)
    expect(result.current.playlists.map((playlist) => playlist.name)).toEqual(['Bravo', 'Alpha'])

    await act(() => {
      result.current.toggleSort()
    })

    expect(result.current.sort).toBe(PlaylistSort.Name)
    expect(result.current.playlists.map((playlist) => playlist.name)).toEqual(['Alpha', 'Bravo'])
  })
})
