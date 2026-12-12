// Services
import { emitPlaybackStatus, playerCalls, resetPlayback } from './playerServiceMock'
import { pause, play, playerState, restart, seek, stop } from './playerService'

// Types
import { PlaybackState } from '../../types/playbackState/playbackState'


const toneDuration = 8
const tappedPosition = 2

jest.mock('expo-audio', () => {
  const mock = jest.requireActual('./playerServiceMock')

  return mock.expoAudioModule()
})

describe('playerService', () => {
  beforeEach(() => {
    resetPlayback()
  })

  it('plays the tone in the foreground', async () => {
    await play()

    expect(playerCalls().audioModes).toEqual([
      {
        interruptionMode: 'doNotMix',
        playsInSilentMode: true,
      },
    ])
    expect(playerCalls().playCount).toBe(1)
    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('pauses and holds the position', () => {
    playerState.playbackState = PlaybackState.Playing
    playerState.position = tappedPosition

    pause()

    expect(playerCalls().pauseCount).toBe(1)
    expect(playerState.position).toBe(tappedPosition)
    expect(playerState.playbackState).toBe(PlaybackState.Paused)
  })

  it('returns to the start on stop', async () => {
    playerState.playbackState = PlaybackState.Playing
    playerState.duration = toneDuration
    playerState.position = tappedPosition

    await stop()

    expect(playerCalls().pauseCount).toBe(1)
    expect(playerCalls().seekPositions).toEqual([0])
    expect(playerState.position).toBe(0)
    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
  })

  it('moves to the tapped position', async () => {
    playerState.duration = toneDuration

    await seek(tappedPosition)

    expect(playerState.position).toBe(tappedPosition)
    expect(playerCalls().seekPositions).toEqual([tappedPosition])
  })

  it('stays at the end when the seek is past the tone', async () => {
    playerState.duration = toneDuration

    await seek(9)

    expect(playerState.position).toBe(toneDuration)
    expect(playerCalls().seekPositions).toEqual([toneDuration])
  })

  it('stays at the start when the seek is before the tone', async () => {
    playerState.duration = toneDuration

    await seek(-1)

    expect(playerState.position).toBe(0)
    expect(playerCalls().seekPositions).toEqual([0])
  })

  it('returns to the start and keeps playing on restart', async () => {
    playerState.playbackState = PlaybackState.Playing
    playerState.duration = toneDuration
    playerState.position = tappedPosition

    await restart()

    expect(playerState.position).toBe(0)
    expect(playerState.playbackState).toBe(PlaybackState.Playing)
  })

  it('stores the position from a status update', () => {
    emitPlaybackStatus({
      currentTime: 2,
      didJustFinish: false,
      duration: toneDuration,
      playing: true,
    })

    expect(playerState.position).toBe(2)
  })

  it('stores the duration from a status update', () => {
    emitPlaybackStatus({
      currentTime: 2,
      didJustFinish: false,
      duration: toneDuration,
      playing: true,
    })

    expect(playerState.duration).toBe(toneDuration)
  })

  it('keeps playing while the tone is waiting', () => {
    playerState.playbackState = PlaybackState.Playing

    emitPlaybackStatus({
      currentTime: 1,
      didJustFinish: false,
      duration: toneDuration,
      playing: false,
      timeControlStatus: 'waiting',
    })

    expect(playerState.playbackState).toBe(PlaybackState.Playing)
    expect(playerState.position).toBe(1)
  })

  it('marks paused when playback status is paused', () => {
    playerState.playbackState = PlaybackState.Playing

    emitPlaybackStatus({
      currentTime: 1,
      didJustFinish: false,
      duration: toneDuration,
      playing: false,
      timeControlStatus: 'paused',
    })

    expect(playerState.playbackState).toBe(PlaybackState.Paused)
  })

  it('returns to the start when the tone finishes', () => {
    playerState.playbackState = PlaybackState.Playing
    playerState.position = toneDuration

    emitPlaybackStatus({
      currentTime: toneDuration,
      didJustFinish: true,
      duration: toneDuration,
      playing: false,
    })

    expect(playerState.position).toBe(0)
    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
    expect(playerCalls().seekPositions).toEqual([0])
  })

  it('stays stopped when a paused status arrives after stop', async () => {
    playerState.playbackState = PlaybackState.Playing
    playerState.duration = toneDuration
    await stop()

    emitPlaybackStatus({
      currentTime: 0,
      didJustFinish: false,
      duration: toneDuration,
      playing: false,
    })

    expect(playerState.playbackState).toBe(PlaybackState.Stopped)
  })
})
