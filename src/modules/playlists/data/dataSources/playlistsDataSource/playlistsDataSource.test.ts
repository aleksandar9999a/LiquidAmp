// DataSources
import { playlistsState } from './playlistsDataSource'


describe('playlistsDataSource', () => {
  it('starts empty', () => {
    expect(playlistsState.playlists).toEqual([])
  })
})
