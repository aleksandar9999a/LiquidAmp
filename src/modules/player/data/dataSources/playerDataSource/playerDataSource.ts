// Types
import { Track } from '@/core'
import { PlaybackState } from '../../../domain/types/playbackState/playbackState'

// Third-Party Libs
import { proxy } from 'valtio'


const bundledTrackId = 'tone'
const bundledTrackTitle = 'Test Tone'
const bundledTrackArtist = 'LiquidAmp'
const bundledTrackUri = 'asset://tone'
const bundledTrackDuration = 0

export const bundledTrack: Track = {
  id: bundledTrackId,
  title: bundledTrackTitle,
  artist: bundledTrackArtist,
  uri: bundledTrackUri,
  duration: bundledTrackDuration,
}

export const playerState = proxy({
  playbackState: PlaybackState.Stopped,
  position: 0,
  duration: 0,
  track: bundledTrack,
})
