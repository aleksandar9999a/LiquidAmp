// Assets
import bookmarks from '../../../../../../assets/images/walls/bookmarks.png'
import library from '../../../../../../assets/images/walls/library.png'
import playlists from '../../../../../../assets/images/walls/playlists.png'
import search from '../../../../../../assets/images/walls/search.png'

// Types
import { Wall } from '../../../domain/types/wall/wall'
import { WallName } from '../../../domain/types/wallName/wallName'


const wallByName: Record<WallName, Wall> = {
  [WallName.Library]: {
    base: '#08090F',
    source: library,
  },
  [WallName.Search]: {
    base: '#07090E',
    source: search,
  },
  [WallName.Bookmarks]: {
    base: '#0B0910',
    source: bookmarks,
  },
  [WallName.Playlists]: {
    base: '#09080F',
    source: playlists,
  },
}

export function wallFor(name: WallName) {
  return wallByName[name]
}
