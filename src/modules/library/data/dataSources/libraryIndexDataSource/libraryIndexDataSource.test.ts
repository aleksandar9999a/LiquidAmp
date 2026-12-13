// DataSources
import { clearLibraryIndexFiles, replaceLibraryIndexFile } from './libraryIndexFileMock'
import { readLibraryIndex, writeLibraryIndex } from './libraryIndexDataSource'

// Types
import { LibraryEntry } from '../../../domain/types/libraryEntry/libraryEntry'


const drive: LibraryEntry = {
  path: 'Album/Midnight.mp3',
  title: 'Midnight',
  artist: 'Neon Harbor',
  duration: 6,
  size: 1200,
  addedAt: 10,
}

jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('./libraryIndexFileMock')

  return mock.libraryIndexFileModule()
})

jest.mock('react-native-reanimated', () => {
  const mock = jest.requireActual('../../../../player/data/dataSources/bookmarksDataSource/reanimatedMock')

  return mock.reanimatedModule()
})

describe('libraryIndexDataSource', () => {
  beforeEach(() => {
    clearLibraryIndexFiles()
  })

  it('reads an empty index when nothing is stored', () => {
    expect(readLibraryIndex()).toEqual({ entries: [] })
  })

  it('reads the index it wrote', () => {
    writeLibraryIndex({ entries: [drive], folderUri: 'content://music' })

    expect(readLibraryIndex()).toEqual({ entries: [drive], folderUri: 'content://music' })
  })

  it('reads an empty index from a broken file', () => {
    replaceLibraryIndexFile('not-json')

    expect(readLibraryIndex()).toEqual({ entries: [] })
  })

  it('skips a broken entry', () => {
    replaceLibraryIndexFile(JSON.stringify({ entries: [drive, { path: 'broken' }] }))

    expect(readLibraryIndex().entries).toEqual([drive])
  })

  it('keeps tag fields on an entry', () => {
    const tagged: LibraryEntry = {
      ...drive,
      sampleRate: 44100,
      channels: 2,
      bitrate: 320,
      artworkName: 'abc.jpg',
      tagsVersion: 1,
    }

    writeLibraryIndex({ entries: [tagged] })

    expect(readLibraryIndex().entries).toEqual([tagged])
  })

  it('keeps the folder URI', () => {
    writeLibraryIndex({ entries: [], folderUri: 'content://music' })

    expect(readLibraryIndex().folderUri).toBe('content://music')
  })
})
