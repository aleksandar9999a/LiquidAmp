// DataSources
import { playerState } from './playerDataSource'

// Types
import { PlaybackState } from '../../../domain/types/playbackState/playbackState'
import { TrackStep } from '../../../domain/types/trackStep/trackStep'


describe('playerDataSource', () => {
  it('starts without a track', () => {
    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
    expect(playerState.position).toBe(0)
    expect(playerState.duration).toBe(0)
    expect(playerState.track).toBeUndefined()
    expect(playerState.queue).toEqual([])
    expect(playerState.sourceQueue).toEqual([])
    expect(playerState.queueTitle).toBe('')
    expect(playerState.queueSourceId).toBe('')
  })

  it('starts the queue without a direction', () => {
    expect(playerState.trackStep).toBe(TrackStep.Jump)
  })

  it('starts with nothing loading', () => {
    expect(playerState.isLoadingTrack).toBe(false)
  })

  it('starts with the lock screen off', () => {
    expect(playerState.isLockScreenActive).toBe(false)
  })

  it('starts at full volume with shuffle, repeat and bookmarks off', () => {
    expect(playerState.volume).toBe(1)
    expect(playerState.isShuffleOn).toBe(false)
    expect(playerState.isRepeatOn).toBe(false)
    expect(playerState.bookmarks).toEqual([])
  })
})
