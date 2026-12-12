// DataSources
import { bundledSource, bundledTracks, playerState } from './playerDataSource'

// Types
import { PlaybackState } from '../../../domain/types/playbackState/playbackState'
import { TrackStep } from '../../../domain/types/trackStep/trackStep'


describe('playerDataSource', () => {
  it('starts stopped at the beginning of the first tone', () => {
    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
    expect(playerState.position).toBe(0)
    expect(playerState.track.id).toBe(bundledTracks[0].id)
  })

  it('queues the three bundled tones in order', () => {
    expect(playerState.queue.map((track) => track.id)).toEqual(['midnight-drive', 'chrome-hearts', 'signal-fade'])
    expect(playerState.queueIndex).toBe(0)
  })

  it('starts the first tone without a direction', () => {
    expect(playerState.trackStep).toBe(TrackStep.Jump)
  })

  it('starts with no tone loading', () => {
    expect(playerState.isLoadingTrack).toBe(false)
  })

  it('names the queue after the Night Drive playlist', () => {
    expect(playerState.queueTitle).toBe('Night Drive')
  })

  it('knows the length of each tone', () => {
    expect(bundledTracks.map((track) => track.duration)).toEqual([6, 8, 10])
  })

  it('describes each tone as mono 44.1 kHz at 706 kbps', () => {
    expect(bundledTracks.every((track) => track.channels === 1 && track.sampleRate === 44100 && track.bitrate === 706)).toBe(true)
  })

  it('finds the audio for each bundled tone', () => {
    // eslint-disable-next-line no-restricted-syntax -- A source id of 0 is still a bundled file.
    expect(bundledTracks.every((track) => bundledSource(track.uri) !== undefined)).toBe(true)
  })

  it('finds no bundled audio for a file on the device', () => {
    expect(bundledSource('file:///music/song.mp3')).toBeUndefined()
  })

  it('starts at full volume with shuffle, repeat and bookmarks off', () => {
    expect(playerState.volume).toBe(1)
    expect(playerState.isShuffleOn).toBe(false)
    expect(playerState.isRepeatOn).toBe(false)
    expect(playerState.bookmarks).toEqual([])
  })
})
