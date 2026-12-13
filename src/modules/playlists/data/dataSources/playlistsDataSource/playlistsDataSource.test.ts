// DataSources
import { clearPlaylistFiles, replacePlaylistsFile } from './playlistsFileMock'
import { playlistsState, readPlaylists, writePlaylists } from './playlistsDataSource'

// Types
import { StoredPlaylist } from '../../../domain/types/storedPlaylist/storedPlaylist'


const road: StoredPlaylist = {
  id: 'road',
  name: 'Road trip',
  trackIds: ['alpha'],
  editedAt: 10,
}

jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('./playlistsFileMock')

  return mock.playlistsFileModule()
})

jest.mock('react-native-reanimated', () => {
  const mock = jest.requireActual('../../../../player/data/dataSources/bookmarksDataSource/reanimatedMock')

  return mock.reanimatedModule()
})

describe('playlistsDataSource', () => {
  beforeEach(() => {
    clearPlaylistFiles()
    playlistsState.playlists = []
  })

  it('starts empty', () => {
    expect(playlistsState.playlists).toEqual([])
  })

  it('reads none when nothing is stored', () => {
    expect(readPlaylists()).toEqual([])
  })

  it('reads the playlists it wrote', () => {
    writePlaylists([road])

    expect(readPlaylists()).toEqual([road])
  })

  it('reads none from a broken file', () => {
    replacePlaylistsFile('not-json')

    expect(readPlaylists()).toEqual([])
  })

  it('skips a broken entry', () => {
    replacePlaylistsFile(JSON.stringify([road, { id: 'broken' }]))

    expect(readPlaylists()).toEqual([road])
  })
})
