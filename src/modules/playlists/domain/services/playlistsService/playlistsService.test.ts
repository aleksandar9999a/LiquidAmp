// DataSources
import { demoPlaylists } from '../../../data/dataSources/playlistsDataSource/playlistsDataSource'

// Services
import { mosaicSeeds, playlistById, playlistLength, playlistProgress } from './playlistsService'


const nightDrive = demoPlaylists[0]
const focusLoops = demoPlaylists[3]

describe('playlistsService', () => {
  it('adds up the length of every song', () => {
    expect(playlistLength(focusLoops)).toBe(10 + 6 + 10 + 8 + 6)
  })

  it('builds the mosaic from four different album covers', () => {
    expect(mosaicSeeds(nightDrive)).toEqual(['Velvet Rooms', 'Overdrive', 'Harbor Lights', 'Ultraviolet'])
  })

  it('repeats covers when a playlist has fewer than four albums', () => {
    const tinyList = { ...nightDrive, tracks: nightDrive.tracks.slice(0, 2) }

    expect(mosaicSeeds(tinyList)).toEqual(['Velvet Rooms', 'Overdrive', 'Velvet Rooms', 'Overdrive'])
  })

  it('leaves the mosaic empty for an empty playlist', () => {
    expect(mosaicSeeds({ ...nightDrive, tracks: [] })).toEqual([])
  })

  it('finds a playlist by id', () => {
    expect(playlistById(demoPlaylists, 'gym-overdrive')?.name).toBe('Gym Overdrive')
  })

  it('counts the time across the whole playlist', () => {
    expect(playlistProgress(nightDrive, 'midnight-drive', 2)).toEqual({
      trackNumber: 3,
      trackCount: 14,
      elapsed: 8 + 8 + 2,
      total: playlistLength(nightDrive),
    })
  })

  it('starts at zero when the playing song is not in the playlist', () => {
    expect(playlistProgress(focusLoops, 'midnight-drive', 4)).toEqual({
      trackNumber: 0,
      trackCount: 5,
      elapsed: 0,
      total: playlistLength(focusLoops),
    })
  })
})
