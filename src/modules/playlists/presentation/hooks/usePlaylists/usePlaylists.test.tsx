// Modules
import { Track } from '@/core'

// Services
import { playlistsState } from '../../../domain/services/playlistsService/playlistsService'

// Types
import { Playlist } from '../../../domain/types/playlist/playlist'

// Third-Party Libs
import { renderHook } from '@testing-library/react-native'

// Hooks
import { usePlaylists } from './usePlaylists'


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

const stored: Playlist[] = [
  { id: 'night-drive', name: 'Night Drive', tracks: [], editedAt: 4 },
  { id: 'morning-coffee', name: 'Morning Coffee', tracks: [], editedAt: 3 },
  { id: 'gym-overdrive', name: 'Gym Overdrive', tracks: [], editedAt: 2 },
  focusLoops,
]

describe('usePlaylists', () => {
  beforeEach(() => {
    playlistsState.playlists = stored
  })

  afterEach(() => {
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
})
