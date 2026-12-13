// DataSources
import { clearLibraryFiles, seedLibraryFile } from './libraryFolderMock'
import { artworkFileUri, artworkNameFor, cacheArtwork, hasCachedArtwork, libraryRoot, listAudioFiles, uriFor } from './libraryFolderDataSource'

// Third-Party Libs
import { Platform } from 'react-native'


jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('./libraryFolderMock')

  return mock.libraryFolderModule()
})

function listedPaths() {
  const root = libraryRoot()

  if (!root) {
    return []
  }

  return listAudioFiles(root).map((file) => file.path).sort()
}

describe('libraryFolderDataSource', () => {
  beforeEach(() => {
    clearLibraryFiles()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('lists audio files in nested folders', () => {
    seedLibraryFile('document/Root.mp3', 10)
    seedLibraryFile('document/Album/Nested.m4a', 20)

    expect(listedPaths()).toEqual(['Album/Nested.m4a', 'Root.mp3'])
  })

  it('skips hidden folders and files', () => {
    seedLibraryFile('document/.liquidamp/hidden.mp3', 5)
    seedLibraryFile('document/.secret.mp3', 5)
    seedLibraryFile('document/Visible.mp3', 8)

    expect(listedPaths()).toEqual(['Visible.mp3'])
  })

  it('skips other extensions', () => {
    seedLibraryFile('document/notes.txt', 4)
    seedLibraryFile('document/cover.jpg', 9)
    seedLibraryFile('document/Song.mp3', 12)

    expect(listedPaths()).toEqual(['Song.mp3'])
  })

  it('matches extensions in any case', () => {
    seedLibraryFile('document/Tone.WAV', 6)
    seedLibraryFile('document/Album/Song.Flac', 7)

    expect(listedPaths()).toEqual(['Album/Song.Flac', 'Tone.WAV'])
  })

  it('decodes spaces in a nested file name', () => {
    seedLibraryFile('document/Album/Ada%20-%20Harbor.wav', 11)

    const root = libraryRoot()
    const files = root ? listAudioFiles(root) : []

    expect(files).toEqual([{ path: 'Album/Ada - Harbor.wav', name: 'Ada - Harbor.wav', size: 11 }])
  })

  it('builds the iOS URI from the relative path', () => {
    expect(uriFor('Album/Song.mp3')).toBe('document/Album/Song.mp3')
  })

  it('returns the content URI as is on Android', () => {
    jest.replaceProperty(Platform, 'OS', 'android')

    expect(uriFor('content://music/song.mp3')).toBe('content://music/song.mp3')
  })

  it('keeps one artwork name for one path', () => {
    expect(artworkNameFor('Album/Song.mp3', 'image/jpeg')).toBe(artworkNameFor('Album/Song.mp3', 'image/jpeg'))
  })

  it('uses a png extension for a png cover', () => {
    expect(artworkNameFor('Album/Song.mp3', 'image/png').endsWith('.png')).toBe(true)
  })

  it('writes a cover into the cache', () => {
    const name = artworkNameFor('Album/Song.mp3', 'image/jpeg')
    const bytes = Uint8Array.of(0xff, 0xd8)

    expect(hasCachedArtwork(name)).toBe(false)

    cacheArtwork(name, bytes)

    expect(hasCachedArtwork(name)).toBe(true)
    expect(artworkFileUri(name)).toBe(`cache/artwork/${name}`)
  })

  it('has no root on Android before a pick', () => {
    jest.replaceProperty(Platform, 'OS', 'android')

    expect(libraryRoot()).toBeUndefined()
  })
})
