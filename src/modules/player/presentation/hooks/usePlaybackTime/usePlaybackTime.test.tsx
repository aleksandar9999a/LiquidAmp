// Services
import { playerState } from '../../../domain/services/playerService/playerService'

// Third-Party Libs
import { act, renderHook } from '@testing-library/react-native'

// Hooks
import { usePlaybackTime } from './usePlaybackTime'


const tappedPosition = 2
const trackDuration = 6

jest.mock('react-native-audio-api', () => {
  const mock = jest.requireActual('../../../domain/services/playerService/playerServiceMock')

  return mock.audioApiModule()
})

jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('../../../data/dataSources/bookmarksDataSource/bookmarksFileMock')

  return mock.bookmarksFileModule()
})

describe('usePlaybackTime', () => {
  afterEach(async () => {
    await act(async () => {
      playerState.position = 0
      playerState.duration = 0
    })
  })

  it('shows the playback position', async () => {
    playerState.position = 0
    const { result } = await renderHook(() => usePlaybackTime())

    await act(async () => {
      playerState.position = tappedPosition
    })

    expect(result.current.position).toBe(tappedPosition)
  })

  it('shows the track duration', async () => {
    playerState.duration = 0
    const { result } = await renderHook(() => usePlaybackTime())

    await act(async () => {
      playerState.duration = trackDuration
    })

    expect(result.current.duration).toBe(trackDuration)
  })
})
