// Modules
import { Track } from '@/core'
import { Playlist } from '../../../domain/types/playlist/playlist'

// Third-Party Libs
import { proxy } from 'valtio'


const toneBitrate = 706
const toneSampleRate = 44100
const toneChannels = 1
const dayMs = 86_400_000
const catalogStart = 1_765_000_000_000

const lengthByTone: Record<string, number> = {
  'asset://tone-1': 6,
  'asset://tone-2': 8,
  'asset://tone-3': 10,
}

const song = (id: string, title: string, artist: string, album: string, year: number, tone: string): Track => {
  return {
    id,
    title,
    artist,
    album,
    year,
    uri: tone,
    duration: lengthByTone[tone],
    bitrate: toneBitrate,
    sampleRate: toneSampleRate,
    channels: toneChannels,
  }
}

// Demo songs keep the library ids, so the playing row lights up in both places.
const songById: Record<string, Track> = {
  'afterglow': song('afterglow', 'Afterglow', 'Velvet Static', 'Velvet Rooms', 2023, 'asset://tone-2'),
  'cassette-summer': song('cassette-summer', 'Cassette Summer', 'Parallax Bloom', 'Neon Bloom', 2025, 'asset://tone-3'),
  'chrome-hearts': song('chrome-hearts', 'Chrome Hearts', 'Mira Sol', 'Ultraviolet', 2025, 'asset://tone-2'),
  'dial-up-romance': song('dial-up-romance', 'Dial-Up Romance', 'The Modems', 'Dial Tone', 2022, 'asset://tone-1'),
  'electric-tide': song('electric-tide', 'Electric Tide', 'Low Orbit', 'Low Orbit', 2024, 'asset://tone-3'),
  'harbor-lights': song('harbor-lights', 'Harbor Lights', 'Neon Harbor', 'Harbor Lights', 2026, 'asset://tone-2'),
  'midnight-drive': song('midnight-drive', 'Midnight Drive', 'Neon Harbor', 'Harbor Lights', 2026, 'asset://tone-1'),
  'neo-tokyo': song('neo-tokyo', 'Neo Tokyo', 'The Modems', 'Dial Tone', 2022, 'asset://tone-3'),
  'neon-rain': song('neon-rain', 'Neon Rain', 'Kilowatt Kids', 'Overdrive', 2024, 'asset://tone-1'),
  'northern-lights': song('northern-lights', 'Northern Lights', 'Aurora Unit', 'Polar Night', 2023, 'asset://tone-3'),
  'overdrive': song('overdrive', 'Overdrive', 'Kilowatt Kids', 'Overdrive', 2024, 'asset://tone-2'),
  'polaroid-skies': song('polaroid-skies', 'Polaroid Skies', 'Parallax Bloom', 'Neon Bloom', 2025, 'asset://tone-1'),
  'rewind': song('rewind', 'Rewind', 'The Tapedecks', 'Tape Hiss', 2021, 'asset://tone-2'),
  'signal-fade': song('signal-fade', 'Signal Fade', 'Low Orbit', 'Low Orbit', 2024, 'asset://tone-3'),
  'solar-wind': song('solar-wind', 'Solar Wind', 'Aurora Unit', 'Polar Night', 2023, 'asset://tone-1'),
  'sunset-protocol': song('sunset-protocol', 'Sunset Protocol', 'Mira Sol', 'Ultraviolet', 2025, 'asset://tone-3'),
  'velvet-rooms': song('velvet-rooms', 'Velvet Rooms', 'Velvet Static', 'Velvet Rooms', 2023, 'asset://tone-1'),
}

const playlist = (id: string, name: string, trackIds: string[], daysAgo: number): Playlist => {
  return {
    id,
    name,
    tracks: trackIds.map((trackId) => songById[trackId]),
    editedAt: catalogStart - daysAgo * dayMs,
  }
}

export const demoPlaylists: Playlist[] = [
  playlist('night-drive', 'Night Drive', [
    'afterglow',
    'overdrive',
    'midnight-drive',
    'chrome-hearts',
    'signal-fade',
    'cassette-summer',
    'rewind',
    'northern-lights',
    'sunset-protocol',
    'dial-up-romance',
    'electric-tide',
    'velvet-rooms',
    'polaroid-skies',
    'solar-wind',
  ], 0),
  playlist('morning-coffee', 'Morning Coffee', ['cassette-summer', 'polaroid-skies', 'afterglow', 'velvet-rooms', 'harbor-lights', 'sunset-protocol'], 4),
  playlist('gym-overdrive', 'Gym Overdrive', ['overdrive', 'neon-rain', 'electric-tide', 'dial-up-romance', 'neo-tokyo', 'chrome-hearts', 'midnight-drive'], 9),
  playlist('focus-loops', 'Focus Loops', ['northern-lights', 'solar-wind', 'signal-fade', 'rewind', 'velvet-rooms'], 16),
]

export const playlistsState = proxy({
  playlists: [...demoPlaylists],
})
