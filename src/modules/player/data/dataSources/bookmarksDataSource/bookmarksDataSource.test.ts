// DataSources
import { clearBookmarkFiles, replaceBookmarksFile } from './bookmarksFileMock'
import { readBookmarks, writeBookmarks } from './bookmarksDataSource'

// Types
import { Bookmark } from '../../../domain/types/bookmark/bookmark'


const drop: Bookmark = {
  id: 'midnight-drive-1',
  trackId: 'midnight-drive',
  position: 2.4,
  number: 1,
}

jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('./bookmarksFileMock')

  return mock.bookmarksFileModule()
})

jest.mock('react-native-reanimated', () => {
  const mock = jest.requireActual('./reanimatedMock')

  return mock.reanimatedModule()
})

describe('bookmarksDataSource', () => {
  beforeEach(() => {
    clearBookmarkFiles()
  })

  it('reads no bookmarks when nothing is stored', () => {
    expect(readBookmarks()).toEqual([])
  })

  it('reads the bookmarks written on the device', () => {
    writeBookmarks([drop])

    expect(readBookmarks()).toEqual([drop])
  })

  it('reads no bookmarks when the file is not json', () => {
    replaceBookmarksFile('not-json')

    expect(readBookmarks()).toEqual([])
  })

  it('reads no bookmarks when the file is not a list', () => {
    replaceBookmarksFile(JSON.stringify({ bookmarks: [drop] }))

    expect(readBookmarks()).toEqual([])
  })

  it('skips an entry that is not a bookmark', () => {
    replaceBookmarksFile(JSON.stringify([drop, { id: 'broken', position: 'late' }]))

    expect(readBookmarks()).toEqual([drop])
  })

  it('keeps the time a bookmark was made', () => {
    const dated = { ...drop, createdAt: 1_765_000_000_000 }

    writeBookmarks([dated])

    expect(readBookmarks()).toEqual([dated])
  })

  it('skips a bookmark with a broken time', () => {
    replaceBookmarksFile(JSON.stringify([{ ...drop, createdAt: 'yesterday' }]))

    expect(readBookmarks()).toEqual([])
  })
})
