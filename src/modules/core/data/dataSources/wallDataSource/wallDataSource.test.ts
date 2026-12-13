// DataSources
import { wallFor } from './wallDataSource'

// Types
import { WallName } from '../../../domain/types/wallName/wallName'


jest.mock('../../../../../../assets/images/walls/bookmarks.png', () => 'bookmarks')
jest.mock('../../../../../../assets/images/walls/library.png', () => 'library')
jest.mock('../../../../../../assets/images/walls/playlists.png', () => 'playlists')
jest.mock('../../../../../../assets/images/walls/search.png', () => 'search')

const wallNames = [WallName.Library, WallName.Search, WallName.Bookmarks, WallName.Playlists]

describe('wallDataSource', () => {
  it('gives every wall its own picture over a dark base', () => {
    const walls = wallNames.map(wallFor)

    expect(walls.map((wall) => wall.base)).toEqual(['#08090F', '#07090E', '#0B0910', '#09080F'])
    expect(new Set(walls.map((wall) => wall.source)).size).toBe(wallNames.length)
  })
})
