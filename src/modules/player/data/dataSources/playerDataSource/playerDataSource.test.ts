// DataSources
import { bundledTrack, playerState } from './playerDataSource'

// Types
import { PlaybackState } from '../../../domain/types/playbackState/playbackState'


describe('playerDataSource', () => {
  it('starts stopped at the beginning of the bundled tone', () => {
    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
    expect(playerState.position).toBe(0)
    expect(playerState.duration).toBe(0)
    expect(playerState.track.id).toBe(bundledTrack.id)
    expect(playerState.track.title).toBe(bundledTrack.title)
    expect(playerState.track.artist).toBe(bundledTrack.artist)
  })
})
