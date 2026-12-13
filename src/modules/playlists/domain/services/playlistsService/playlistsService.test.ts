// Modules
import { Track } from '@/core'

// Services
import { mosaicSeeds, playlistById, playlistLength, playlistProgress } from './playlistsService'

// Types
import { Playlist } from '../../types/playlist/playlist'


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

describe('playlistsService', () => {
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
})
