// Modules
import { Track } from '@/core'
import { Album } from '../../../domain/types/album/album'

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

const album = (title: string, artist: string, year: number, daysAgo: number): Album => {
  return {
    id: title.toLowerCase().replace(/\s+/g, '-'),
    title,
    artist,
    year,
    addedAt: catalogStart - daysAgo * dayMs,
  }
}

export const demoSongs: Track[] = [
  song('afterglow', 'Afterglow', 'Velvet Static', 'Velvet Rooms', 2023, 'asset://tone-2'),
  song('cassette-summer', 'Cassette Summer', 'Parallax Bloom', 'Neon Bloom', 2025, 'asset://tone-3'),
  song('chrome-hearts', 'Chrome Hearts', 'Mira Sol', 'Ultraviolet', 2025, 'asset://tone-2'),
  song('dial-up-romance', 'Dial-Up Romance', 'The Modems', 'Dial Tone', 2022, 'asset://tone-1'),
  song('electric-tide', 'Electric Tide', 'Low Orbit', 'Low Orbit', 2024, 'asset://tone-3'),
  song('harbor-lights', 'Harbor Lights', 'Neon Harbor', 'Harbor Lights', 2026, 'asset://tone-2'),
  song('midnight-drive', 'Midnight Drive', 'Neon Harbor', 'Harbor Lights', 2026, 'asset://tone-1'),
  song('neo-tokyo', 'Neo Tokyo', 'The Modems', 'Dial Tone', 2022, 'asset://tone-3'),
  song('neon-rain', 'Neon Rain', 'Kilowatt Kids', 'Overdrive', 2024, 'asset://tone-1'),
  song('northern-lights', 'Northern Lights', 'Aurora Unit', 'Polar Night', 2023, 'asset://tone-3'),
  song('overdrive', 'Overdrive', 'Kilowatt Kids', 'Overdrive', 2024, 'asset://tone-2'),
  song('polaroid-skies', 'Polaroid Skies', 'Parallax Bloom', 'Neon Bloom', 2025, 'asset://tone-1'),
  song('rewind', 'Rewind', 'The Tapedecks', 'Tape Hiss', 2021, 'asset://tone-2'),
  song('signal-fade', 'Signal Fade', 'Low Orbit', 'Low Orbit', 2024, 'asset://tone-3'),
  song('solar-wind', 'Solar Wind', 'Aurora Unit', 'Polar Night', 2023, 'asset://tone-1'),
  song('sunset-protocol', 'Sunset Protocol', 'Mira Sol', 'Ultraviolet', 2025, 'asset://tone-3'),
  song('velvet-rooms', 'Velvet Rooms', 'Velvet Static', 'Velvet Rooms', 2023, 'asset://tone-1'),
]

export const demoAlbums: Album[] = [
  album('Harbor Lights', 'Neon Harbor', 2026, 1),
  album('Ultraviolet', 'Mira Sol', 2025, 3),
  album('Low Orbit', 'Low Orbit', 2024, 6),
  album('Tape Hiss', 'The Tapedecks', 2021, 9),
  album('Neon Bloom', 'Parallax Bloom', 2025, 14),
  album('Velvet Rooms', 'Velvet Static', 2023, 20),
  album('Dial Tone', 'The Modems', 2022, 31),
  album('Overdrive', 'Kilowatt Kids', 2024, 45),
  album('Polar Night', 'Aurora Unit', 2023, 60),
]

export const libraryState = proxy({
  songs: [...demoSongs],
  albums: [...demoAlbums],
  localSongs: [] as Track[],
  isScanning: false,
  folderUri: undefined as string | undefined,
})
