// Modules
import { Track } from '@/core'
import { Bookmark } from '../../../domain/types/bookmark/bookmark'
import { PlaybackState } from '../../../domain/types/playbackState/playbackState'
import { TrackStep } from '../../../domain/types/trackStep/trackStep'

// Third-Party Libs
import { proxy } from 'valtio'
import firstToneSource from '../../../../../../assets/audio/tone-1.wav'
import secondToneSource from '../../../../../../assets/audio/tone-2.wav'
import thirdToneSource from '../../../../../../assets/audio/tone-3.wav'


const toneBitrate = 706
const toneSampleRate = 44100
const toneChannels = 1
export const bundledQueueTitle = 'Night Drive'
export const bundledQueueId = 'bundled'
const fullVolume = 1

const bundledSourceByUri: Record<string, number> = {
  'asset://tone-1': firstToneSource,
  'asset://tone-2': secondToneSource,
  'asset://tone-3': thirdToneSource,
}

export const bundledTracks: Track[] = [
  {
    id: 'midnight-drive',
    title: 'Midnight Drive',
    artist: 'Neon Harbor',
    album: 'Harbor Lights',
    year: 2026,
    uri: 'asset://tone-1',
    duration: 6,
    bitrate: toneBitrate,
    sampleRate: toneSampleRate,
    channels: toneChannels,
  },
  {
    id: 'chrome-hearts',
    title: 'Chrome Hearts',
    artist: 'Mira Sol',
    album: 'Ultraviolet',
    year: 2025,
    uri: 'asset://tone-2',
    duration: 8,
    bitrate: toneBitrate,
    sampleRate: toneSampleRate,
    channels: toneChannels,
  },
  {
    id: 'signal-fade',
    title: 'Signal Fade',
    artist: 'Low Orbit',
    album: 'Low Orbit',
    year: 2024,
    uri: 'asset://tone-3',
    duration: 10,
    bitrate: toneBitrate,
    sampleRate: toneSampleRate,
    channels: toneChannels,
  },
]

export function bundledSource(uri: string) {
  return Object.hasOwn(bundledSourceByUri, uri) ? bundledSourceByUri[uri] : undefined
}

export const playerState = proxy({
  playbackState: PlaybackState.Stopped,
  position: 0,
  duration: bundledTracks[0].duration,
  track: bundledTracks[0],
  sourceQueue: [...bundledTracks],
  queue: [...bundledTracks],
  queueIndex: 0,
  trackStep: TrackStep.Jump,
  isLoadingTrack: false,
  queueTitle: bundledQueueTitle,
  queueSourceId: bundledQueueId,
  volume: fullVolume,
  isShuffleOn: false,
  isRepeatOn: false,
  bookmarks: [] as Bookmark[],
})
