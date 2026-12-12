// Services
import { playerState } from '../../../domain/services/playerService/playerService'
import { resetPlayback } from '../../../domain/services/playerService/playerServiceMock'

// Types
import { PlaybackState } from '../../../domain/types/playbackState/playbackState'

// Third-Party Libs
import { act, renderHook } from '@testing-library/react-native'

// Hooks
import { usePlayer } from './usePlayer'


const toneDuration = 8
const tappedPosition = 2

jest.mock('expo-audio', () => {
  const mock = jest.requireActual('../../../domain/services/playerService/playerServiceMock')

  return mock.expoAudioModule()
})

describe('usePlayer', () => {
  beforeEach(() => {
    resetPlayback()
  })

  it('returns the bundled tone while playback is stopped', async () => {
    const { result } = await renderHook(() => usePlayer())

    expect(result.current.playbackState).toBe(PlaybackState.Stopped)
    expect(result.current.track.title).toBe(playerState.track.title)
    expect(result.current.track.artist).toBe(playerState.track.artist)
  })

  it('keeps next disabled', async () => {
    const { result } = await renderHook(() => usePlayer())

    expect(result.current.isNextEnabled).toBe(false)
  })

  it('shows playing after play', async () => {
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      await result.current.play()
    })

    expect(result.current.playbackState).toBe(PlaybackState.Playing)
  })

  it('shows the position after a seek', async () => {
    playerState.duration = toneDuration
    const { result } = await renderHook(() => usePlayer())

    await act(async () => {
      await result.current.seek(tappedPosition)
    })

    expect(result.current.position).toBe(tappedPosition)
  })
})
