// DataSources
import { wallFor } from './wallDataSource'

// Types
import { WallName } from '../../../domain/types/wallName/wallName'


describe('wallDataSource', () => {
  it('lights the library from the top left in select blue', () => {
    expect(wallFor(WallName.Library).glows[0]).toEqual({
      x: 0,
      y: 0,
      radiusX: 70,
      radiusY: 45,
      color: '#2F5BFF',
      opacity: 0.5,
    })
  })

  it('lights bookmarks from the top right in amber', () => {
    expect(wallFor(WallName.Bookmarks).glows[0].color).toBe('#FFB020')
  })

  it('gives every wall three glows over a dark base', () => {
    const walls = [WallName.Library, WallName.Search, WallName.Bookmarks, WallName.Playlists].map(wallFor)

    expect(walls.map((wall) => wall.glows.length)).toEqual([3, 3, 3, 3])
    expect(walls.map((wall) => wall.base)).toEqual(['#08090F', '#07090E', '#0B0910', '#09080F'])
  })
})
