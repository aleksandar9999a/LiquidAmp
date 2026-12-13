// Modules
import { Track } from '@/core'

// DataSources
import { clearSessionFiles, replaceSessionFile, storedSession } from './sessionFileMock'
import { readSession, writeSession } from './sessionDataSource'

// Types
import { PlaybackSession } from '../../../domain/types/playbackSession/playbackSession'

// Third-Party Libs
import { Platform } from 'react-native'


const song: Track = {
  id: 'Album/Song.mp3',
  title: 'Song',
  artist: 'Ada',
  uri: 'file:///old/Song.mp3',
  duration: 3,
  album: 'Harbor',
  artworkUri: 'file:///cache/art.jpg',
}

const session: PlaybackSession = {
  queue: [song],
  sourceQueue: [song],
  queueIndex: 0,
  position: 1.5,
  volume: 0.4,
  isShuffleOn: true,
  isRepeatOn: false,
  queueTitle: 'Harbor',
  queueSourceId: 'harbor',
}

jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('./sessionFileMock')

  return mock.sessionFileModule()
})

jest.mock('react-native-reanimated', () => {
  const mock = jest.requireActual('../bookmarksDataSource/reanimatedMock')

  return mock.reanimatedModule()
})

describe('sessionDataSource', () => {
  beforeEach(() => {
    clearSessionFiles()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('reads an empty session when nothing is stored', () => {
    expect(readSession()).toEqual({
      queue: [],
      sourceQueue: [],
      queueIndex: 0,
      position: 0,
      volume: 1,
      isShuffleOn: false,
      isRepeatOn: false,
      queueTitle: '',
      queueSourceId: '',
    })
  })

  it('reads the session it wrote', () => {
    writeSession(session)

    const read = readSession()

    expect(read.position).toBe(1.5)
    expect(read.volume).toBe(0.4)
    expect(read.isShuffleOn).toBe(true)
    expect(read.isRepeatOn).toBe(false)
    expect(read.queueTitle).toBe('Harbor')
    expect(read.queueSourceId).toBe('harbor')
    expect(read.queueIndex).toBe(0)
    expect(read.queue[0]?.title).toBe('Song')
    expect(read.queue[0]?.album).toBe('Harbor')
    expect(read.queue[0]?.artworkUri).toBe('file:///cache/art.jpg')
    expect(read.sourceQueue).toHaveLength(1)
  })

  it('reads an empty session from a broken file', () => {
    replaceSessionFile('not-json')

    expect(readSession().queue).toEqual([])
  })

  it('skips a broken song', () => {
    replaceSessionFile(JSON.stringify({
      queue: [{ id: 'Album/Song.mp3', title: 'Song', artist: 'Ada', duration: 3 }, { id: 'broken' }],
      sourceQueue: [{ id: 'Album/Song.mp3', title: 'Song', artist: 'Ada', duration: 3 }],
      queueIndex: 0,
      position: 0,
      volume: 1,
      isShuffleOn: false,
      isRepeatOn: false,
      queueTitle: '',
      queueSourceId: '',
    }))

    expect(readSession().queue.map((track) => track.id)).toEqual(['Album/Song.mp3'])
  })

  it('builds the iOS address from the relative path', () => {
    jest.replaceProperty(Platform, 'OS', 'ios')
    writeSession(session)

    expect(storedSession().includes('file:///old')).toBe(false)
    expect(readSession().queue[0]?.uri).toBe('document/Album/Song.mp3')
  })

  it('keeps the android address as the song id', () => {
    jest.replaceProperty(Platform, 'OS', 'android')
    writeSession({
      ...session,
      queue: [{ ...song, id: 'content://music/song.mp3' }],
      sourceQueue: [{ ...song, id: 'content://music/song.mp3' }],
    })

    expect(readSession().queue[0]?.uri).toBe('content://music/song.mp3')
  })
})
