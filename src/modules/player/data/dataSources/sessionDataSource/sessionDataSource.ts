// Modules
import { appDataFile, Track } from '@/core'

// Types
import { PlaybackSession } from '../../../domain/types/playbackSession/playbackSession'

// Third-Party Libs
import { File, Paths } from 'expo-file-system'
import { Platform } from 'react-native'


const sessionFileName = 'session.json'
const fullVolume = 1

function sessionFile() {
  return appDataFile(sessionFileName)
}

function emptySession(): PlaybackSession {
  return {
    queue: [],
    sourceQueue: [],
    queueIndex: 0,
    position: 0,
    volume: fullVolume,
    isShuffleOn: false,
    isRepeatOn: false,
    queueTitle: '',
    queueSourceId: '',
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function uriFor(id: string) {
  if (Platform.OS === 'android') {
    return id
  }

  return new File(Paths.document, id).uri
}

function copyNumber(stored: Record<string, unknown>, key: string, value: number | undefined) {
  // eslint-disable-next-line no-restricted-syntax -- Zero is a real value, and a missing field stays off the file.
  if (value === undefined) {
    return
  }

  stored[key] = value
}

function trackForFile(track: Track) {
  const stored: Record<string, unknown> = {
    id: track.id,
    title: track.title,
    artist: track.artist,
    duration: track.duration,
  }

  if (track.album) {
    stored.album = track.album
  }

  if (track.artworkUri) {
    stored.artworkUri = track.artworkUri
  }

  copyNumber(stored, 'addedAt', track.addedAt)
  copyNumber(stored, 'year', track.year)
  copyNumber(stored, 'bitrate', track.bitrate)
  copyNumber(stored, 'sampleRate', track.sampleRate)
  copyNumber(stored, 'channels', track.channels)

  return stored
}

function readNumber(value: unknown) {
  if (typeof value !== 'number') {
    return undefined
  }

  return value
}

function trackFromRaw(value: unknown): Track | undefined {
  if (!isRecord(value)) {
    return undefined
  }

  if (typeof value.id !== 'string' || typeof value.title !== 'string' || typeof value.artist !== 'string') {
    return undefined
  }

  if (typeof value.duration !== 'number') {
    return undefined
  }

  const track: Track = {
    id: value.id,
    title: value.title,
    artist: value.artist,
    uri: uriFor(value.id),
    duration: value.duration,
  }

  if (typeof value.album === 'string' && value.album) {
    track.album = value.album
  }

  if (typeof value.artworkUri === 'string' && value.artworkUri) {
    track.artworkUri = value.artworkUri
  }

  const addedAt = readNumber(value.addedAt)
  const year = readNumber(value.year)
  const bitrate = readNumber(value.bitrate)
  const sampleRate = readNumber(value.sampleRate)
  const channels = readNumber(value.channels)

  // eslint-disable-next-line no-restricted-syntax -- Zero is a real value, and a missing field stays off the track.
  if (addedAt !== undefined) {
    track.addedAt = addedAt
  }

  // eslint-disable-next-line no-restricted-syntax -- Year 0 would still be a year.
  if (year !== undefined) {
    track.year = year
  }

  // eslint-disable-next-line no-restricted-syntax -- Zero is a real bitrate, and a missing field stays off the track.
  if (bitrate !== undefined) {
    track.bitrate = bitrate
  }

  // eslint-disable-next-line no-restricted-syntax -- Zero is a real sample rate, and a missing field stays off the track.
  if (sampleRate !== undefined) {
    track.sampleRate = sampleRate
  }

  // eslint-disable-next-line no-restricted-syntax -- Zero channels would still be a count, and a missing field stays off the track.
  if (channels !== undefined) {
    track.channels = channels
  }

  return track
}

function tracksFrom(value: unknown) {
  if (!Array.isArray(value)) {
    return []
  }

  const tracks: Track[] = []

  for (const entry of value) {
    const track = trackFromRaw(entry)

    if (track) {
      tracks.push(track)
    }
  }

  return tracks
}

function sessionFromRaw(raw: string) {
  const parsed: unknown = JSON.parse(raw)

  if (!isRecord(parsed) || !Array.isArray(parsed.queue) || !Array.isArray(parsed.sourceQueue)) {
    return emptySession()
  }

  if (typeof parsed.queueIndex !== 'number' || typeof parsed.position !== 'number' || typeof parsed.volume !== 'number') {
    return emptySession()
  }

  if (typeof parsed.isShuffleOn !== 'boolean' || typeof parsed.isRepeatOn !== 'boolean') {
    return emptySession()
  }

  if (typeof parsed.queueTitle !== 'string' || typeof parsed.queueSourceId !== 'string') {
    return emptySession()
  }

  return {
    queue: tracksFrom(parsed.queue),
    sourceQueue: tracksFrom(parsed.sourceQueue),
    queueIndex: parsed.queueIndex,
    position: parsed.position,
    volume: parsed.volume,
    isShuffleOn: parsed.isShuffleOn,
    isRepeatOn: parsed.isRepeatOn,
    queueTitle: parsed.queueTitle,
    queueSourceId: parsed.queueSourceId,
  }
}

export function readSession() {
  try {
    const file = sessionFile()

    if (!file.exists) {
      return emptySession()
    }

    return sessionFromRaw(file.textSync())
  } catch {
    return emptySession()
  }
}

export function writeSession(session: PlaybackSession) {
  const file = sessionFile()
  const stored = {
    queue: session.queue.map(trackForFile),
    sourceQueue: session.sourceQueue.map(trackForFile),
    queueIndex: session.queueIndex,
    position: session.position,
    volume: session.volume,
    isShuffleOn: session.isShuffleOn,
    isRepeatOn: session.isRepeatOn,
    queueTitle: session.queueTitle,
    queueSourceId: session.queueSourceId,
  }

  file.create({ overwrite: true })
  file.writeSync(JSON.stringify(stored))
}
