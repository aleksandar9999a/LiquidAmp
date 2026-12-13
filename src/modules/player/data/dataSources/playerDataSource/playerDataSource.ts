// Modules
import { Track } from '@/core'

// Types
import { Bookmark } from '../../../domain/types/bookmark/bookmark'
import { PlaybackState } from '../../../domain/types/playbackState/playbackState'
import { TrackStep } from '../../../domain/types/trackStep/trackStep'

// Third-Party Libs
import { proxy } from 'valtio'


const fullVolume = 1

export const playerState = proxy({
  playbackState: PlaybackState.Stopped,
  position: 0,
  duration: 0,
  track: undefined as Track | undefined,
  sourceQueue: [] as Track[],
  queue: [] as Track[],
  queueIndex: 0,
  trackStep: TrackStep.Jump,
  isLoadingTrack: false,
  queueTitle: '',
  queueSourceId: '',
  volume: fullVolume,
  isShuffleOn: false,
  isRepeatOn: false,
  isLockScreenActive: false,
  bookmarks: [] as Bookmark[],
})
