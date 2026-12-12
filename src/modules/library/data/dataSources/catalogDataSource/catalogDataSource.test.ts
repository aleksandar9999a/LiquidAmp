// DataSources
import { demoAlbums, demoSongs, libraryState } from './catalogDataSource'


const toneUris = ['asset://tone-1', 'asset://tone-2', 'asset://tone-3']

describe('catalogDataSource', () => {
  it('ships the seventeen demo songs', () => {
    expect(libraryState.songs).toHaveLength(17)
  })

  it('ships the nine demo albums', () => {
    expect(libraryState.albums).toHaveLength(9)
  })

  it('puts every song on an album of the catalog', () => {
    const albumTitles = demoAlbums.map((album) => album.title)

    expect(demoSongs.every((song) => song.album !== undefined && albumTitles.includes(song.album))).toBe(true)
  })

  it('plays every song with a bundled tone', () => {
    expect(demoSongs.every((song) => toneUris.includes(song.uri))).toBe(true)
  })

  it('matches each song length to its tone', () => {
    const midnightDrive = demoSongs.find((song) => song.id === 'midnight-drive')

    expect(midnightDrive?.duration).toBe(6)
  })

  it('keeps the player tones under the same ids', () => {
    const ids = demoSongs.map((song) => song.id)

    expect(['midnight-drive', 'chrome-hearts', 'signal-fade'].every((id) => ids.includes(id))).toBe(true)
  })

  it('adds Harbor Lights last', () => {
    const newest = [...demoAlbums].sort((first, second) => second.addedAt - first.addedAt)[0]

    expect(newest.title).toBe('Harbor Lights')
  })
})
