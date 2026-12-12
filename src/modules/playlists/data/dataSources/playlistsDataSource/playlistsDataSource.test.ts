// DataSources
import { demoPlaylists, playlistsState } from './playlistsDataSource'


const toneUris = ['asset://tone-1', 'asset://tone-2', 'asset://tone-3']

describe('playlistsDataSource', () => {
  it('ships the four demo playlists', () => {
    expect(playlistsState.playlists.map((playlist) => playlist.name)).toEqual(['Night Drive', 'Morning Coffee', 'Gym Overdrive', 'Focus Loops'])
  })

  it('fills Night Drive with the fourteen mockup songs', () => {
    const nightDrive = demoPlaylists[0]

    expect(nightDrive.tracks).toHaveLength(14)
    expect(nightDrive.tracks[2].title).toBe('Midnight Drive')
  })

  it('plays every song with a bundled tone', () => {
    const tracks = demoPlaylists.flatMap((playlist) => playlist.tracks)

    expect(tracks.every((track) => toneUris.includes(track.uri))).toBe(true)
  })

  it('edits Night Drive last', () => {
    const newest = [...demoPlaylists].sort((first, second) => second.editedAt - first.editedAt)[0]

    expect(newest.id).toBe('night-drive')
  })
})
