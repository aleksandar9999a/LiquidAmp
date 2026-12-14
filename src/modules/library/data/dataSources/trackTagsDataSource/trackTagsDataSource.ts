// Helpers
import { TextEncoding, decodeText } from '../../../helpers/decodeText/decodeText'

// Types
import { TrackTags } from '../../../domain/types/trackTags/trackTags'

// Third-Party Libs
import { File, FileHandle, FileMode } from 'expo-file-system'


const maxTagBytes = 8 * 1024 * 1024
const probeBytes = 8
const id3HeaderBytes = 10
const frameHeaderBytes = 10
const atomHeaderBytes = 8
const dataPrefixBytes = 8
const metaPrefixBytes = 4
const mpegScanBytes = 256 * 1024
const mpegChunkBytes = 4096
const mpegOverlapBytes = 3
const streamInfoRateBytes = 13
const flacBlockHeaderBytes = 4
const pictureMetaBytes = 32
const frontCoverType = 3
const unsyncFlag = 0x80
const extendedHeaderFlag = 0x40
const latin1Encoding = 0
const utf16Encoding = 1
const utf16BeEncoding = 2
const utf8Encoding = 3
const monoChannelMode = 3
const pngMimeType = 'image/png'
const jpegMimeType = 'image/jpeg'
const pngSignature = [0x89, 0x50, 0x4e, 0x47]
const sampleEntryChannelsOffset = 24
const sampleEntryRateOffset = 32
const sampleEntryBytes = 36
const audioEntryTypes = ['mp4a', 'alac']

const textItemKeys: Record<string, 'title' | 'artist' | 'album' | 'year'> = {
  '\u00a9nam': 'title',
  '\u00a9ART': 'artist',
  '\u00a9alb': 'album',
  '\u00a9day': 'year',
}

const containerTypes = ['moov', 'trak', 'mdia', 'minf', 'stbl', 'udta', 'ilst', 'meta']

const mpegHeaderBytes = 4
const xingFramesFlag = 0x1
const layerI = 3
const layerIII = 1
const mpeg1 = 3
const samplesLayerI = 384
const samplesFrame = 1152
const samplesMpeg2LayerIII = 576
const sideInfoMpeg1Stereo = 32
const sideInfoMpeg1Mono = 17
const sideInfoMpeg2Stereo = 17
const sideInfoMpeg2Mono = 9
const bitsPerByte = 8
const streamInfoSampleBit = 108
const streamInfoSampleBits = 36
const streamInfoSampleBytes = 18

const mpegBitrateKbps: Record<string, readonly number[]> = {
  '0-1': [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
  '0-2': [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
  '0-3': [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256],
  '2-1': [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
  '2-2': [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
  '2-3': [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256],
  '3-1': [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
  '3-2': [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384],
  '3-3': [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448],
}

const mpegRates: Record<number, readonly number[]> = {
  0: [11025, 12000, 8000],
  2: [22050, 24000, 16000],
  3: [44100, 48000, 32000],
}

class ByteSource {
  private readTotal = 0

  constructor(private readonly handle: FileHandle) {}

  size() {
    return this.handle.size ?? 0
  }

  async bytesAt(offset: number, length: number) {
    if (length <= 0 || offset < 0) {
      return new Uint8Array()
    }

    const room = maxTagBytes - this.readTotal
    const fileSize = this.size()

    if (room <= 0 || offset >= fileSize) {
      return new Uint8Array()
    }

    const count = Math.min(length, room, fileSize - offset)

    this.handle.offset = offset
    const chunk = await this.handle.readBytes(count)

    this.readTotal += chunk.byteLength

    return chunk
  }
}

function ascii(bytes: Uint8Array, offset: number, length: number) {
  let text = ''

  for (let index = 0; index < length; index += 1) {
    text += String.fromCharCode(bytes[offset + index] ?? 0)
  }

  return text
}

function uint32(bytes: Uint8Array, offset: number) {
  return ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0
}

function syncsafe(bytes: Uint8Array, offset: number) {
  return ((bytes[offset] & 0x7f) << 21) | ((bytes[offset + 1] & 0x7f) << 14) | ((bytes[offset + 2] & 0x7f) << 7) | (bytes[offset + 3] & 0x7f)
}

function le32(bytes: Uint8Array, offset: number) {
  return (bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24)) >>> 0
}

function yearOf(value: string) {
  const digits = value.slice(0, 4)

  if (!/^\d{4}$/.test(digits)) {
    return undefined
  }

  return Number(digits)
}

function assignText(tags: TrackTags, key: 'title' | 'artist' | 'album', value: string) {
  const trimmed = value.trim()

  if (!trimmed || tags[key]) {
    return
  }

  tags[key] = trimmed
}

function assignYear(tags: TrackTags, value: string) {
  const year = yearOf(value)

  // eslint-disable-next-line no-restricted-syntax -- Year 0 would still be a year.
  if (year !== undefined && tags.year === undefined) {
    tags.year = year
  }
}

function textOf(frame: Uint8Array) {
  if (frame.byteLength === 0) {
    return ''
  }

  const encoding = frame[0]
  const payload = frame.subarray(1)
  let text = ''

  if (encoding === latin1Encoding) {
    text = decodeText(payload, TextEncoding.Latin1)
  } else if (encoding === utf16Encoding) {
    text = decodeText(payload, TextEncoding.Utf16)
  } else if (encoding === utf16BeEncoding) {
    text = decodeText(payload, TextEncoding.Utf16Be)
  } else if (encoding === utf8Encoding) {
    text = decodeText(payload, TextEncoding.Utf8)
  }

  return text.replace(/\u0000/g, '').trim()
}

function unsynchronize(bytes: Uint8Array) {
  const out: number[] = []

  for (let index = 0; index < bytes.byteLength; index += 1) {
    out.push(bytes[index])

    if (bytes[index] === 0xff && bytes[index + 1] === 0x00) {
      index += 1
    }
  }

  return Uint8Array.from(out)
}

function terminatorEnd(bytes: Uint8Array, offset: number, encoding: number) {
  const isWide = encoding === utf16Encoding || encoding === utf16BeEncoding

  if (!isWide) {
    const end = bytes.indexOf(0, offset)

    if (end < 0) {
      return bytes.byteLength
    }

    return end + 1
  }

  for (let index = offset; index + 1 < bytes.byteLength; index += 2) {
    if (bytes[index] === 0 && bytes[index + 1] === 0) {
      return index + 2
    }
  }

  return bytes.byteLength
}

function mimeOf(bytes: Uint8Array) {
  const isPng = pngSignature.every((byte, index) => bytes[index] === byte)

  if (isPng) {
    return pngMimeType
  }

  return jpegMimeType
}

function apicOf(frame: Uint8Array) {
  if (frame.byteLength < 4) {
    return undefined
  }

  const encoding = frame[0]
  const mimeEnd = frame.indexOf(0, 1)

  if (mimeEnd < 0) {
    return undefined
  }

  const mime = decodeText(frame.subarray(1, mimeEnd), TextEncoding.Latin1).toLowerCase()
  let offset = mimeEnd + 2
  const descriptionEnd = terminatorEnd(frame, offset, encoding)

  if (descriptionEnd > frame.byteLength) {
    return undefined
  }

  const bytes = frame.subarray(descriptionEnd)

  if (bytes.byteLength === 0) {
    return undefined
  }

  return {
    mimeType: mime.includes('png') ? pngMimeType : jpegMimeType,
    bytes: bytes.slice(),
  }
}

function applyFrame(id: string, frame: Uint8Array, tags: TrackTags) {
  if (id === 'TIT2') {
    assignText(tags, 'title', textOf(frame))

    return
  }

  if (id === 'TPE1') {
    assignText(tags, 'artist', textOf(frame))

    return
  }

  if (id === 'TALB') {
    assignText(tags, 'album', textOf(frame))

    return
  }

  if (id === 'TYER' || id === 'TDRC') {
    assignYear(tags, textOf(frame))

    return
  }

  if (id === 'APIC' && !tags.artwork) {
    const artwork = apicOf(frame)

    if (artwork) {
      tags.artwork = artwork
    }
  }
}

function readBits(bytes: Uint8Array, start: number, width: number) {
  let value = 0

  for (let bit = 0; bit < width; bit += 1) {
    const at = start + bit
    const index = Math.floor(at / 8)
    const mask = 1 << (7 - (at % 8))

    value *= 2

    if ((bytes[index] ?? 0) & mask) {
      value += 1
    }
  }

  return value
}

type MpegFrame = {
  bitrateIndex: number
  channels: number
  index: number
  layer: number
  sampleRate: number
  version: number
}

function samplesInFrame(version: number, layer: number) {
  if (layer === layerI) {
    return samplesLayerI
  }

  if (version !== mpeg1 && layer === layerIII) {
    return samplesMpeg2LayerIII
  }

  return samplesFrame
}

function sideInfoBytes(version: number, channels: number) {
  if (version === mpeg1) {
    return channels === 1 ? sideInfoMpeg1Mono : sideInfoMpeg1Stereo
  }

  return channels === 1 ? sideInfoMpeg2Mono : sideInfoMpeg2Stereo
}

function durationOfFrame(bytes: Uint8Array, frame: MpegFrame, fileSize: number) {
  const samples = samplesInFrame(frame.version, frame.layer)
  const side = sideInfoBytes(frame.version, frame.channels)
  const marker = frame.index + mpegHeaderBytes + side

  if (marker + 12 <= bytes.byteLength) {
    const id = ascii(bytes, marker, 4)
    const flags = uint32(bytes, marker + 4)
    const frames = uint32(bytes, marker + 8)

    if ((id === 'Xing' || id === 'Info') && (flags & xingFramesFlag) !== 0 && frames > 0 && frame.sampleRate > 0) {
      return (frames * samples) / frame.sampleRate
    }
  }

  const table = mpegBitrateKbps[`${frame.version}-${frame.layer}`]
  const bitrate = (table?.[frame.bitrateIndex] ?? 0) * 1000

  if (bitrate <= 0 || fileSize <= 0) {
    return 0
  }

  return (fileSize * bitsPerByte) / bitrate
}

function findMpeg(bytes: Uint8Array): MpegFrame | undefined {
  for (let index = 0; index + 3 < bytes.byteLength; index += 1) {
    if (bytes[index] !== 0xff || (bytes[index + 1] & 0xe0) !== 0xe0) {
      continue
    }

    const version = (bytes[index + 1] >> 3) & 3
    const layer = (bytes[index + 1] >> 1) & 3
    const bitrate = (bytes[index + 2] >> 4) & 0xf
    const rateIndex = (bytes[index + 2] >> 2) & 3
    const channelMode = (bytes[index + 3] >> 6) & 3
    const rates = mpegRates[version]

    if (version === 1 || layer === 0 || bitrate === 0 || bitrate === 0xf || rateIndex === 3 || !rates) {
      continue
    }

    return {
      bitrateIndex: bitrate,
      channels: channelMode === monoChannelMode ? 1 : 2,
      index,
      layer,
      sampleRate: rates[rateIndex],
      version,
    }
  }

  return undefined
}

async function readMpeg(source: ByteSource, tags: TrackTags, start: number) {
  const end = Math.min(source.size(), start + mpegScanBytes)
  let offset = start

  while (offset + 4 <= end) {
    const window = await source.bytesAt(offset, Math.min(mpegChunkBytes, end - offset))

    if (window.byteLength < 4) {
      return
    }

    const found = findMpeg(window)

    if (found) {
      tags.sampleRate = found.sampleRate
      tags.channels = found.channels
      const duration = durationOfFrame(window, found, source.size())

      if (duration > 0) {
        tags.duration = duration
      }

      return
    }

    if (offset + window.byteLength >= end) {
      return
    }

    offset += window.byteLength - mpegOverlapBytes
  }
}

async function readId3(source: ByteSource, tags: TrackTags) {
  const header = await source.bytesAt(0, id3HeaderBytes)

  if (header.byteLength < id3HeaderBytes || ascii(header, 0, 3) !== 'ID3') {
    return
  }

  const version = header[3]

  if (version !== 3 && version !== 4) {
    return
  }

  const flags = header[5]
  const tagSize = syncsafe(header, 6)
  const body = await source.bytesAt(id3HeaderBytes, tagSize)
  let offset = 0

  if ((flags & extendedHeaderFlag) !== 0 && body.byteLength >= 4) {
    offset = version === 4 ? syncsafe(body, 0) : uint32(body, 0) + 4
  }

  while (offset + frameHeaderBytes <= body.byteLength) {
    const id = ascii(body, offset, 4)

    if (!id || id.charCodeAt(0) === 0) {
      break
    }

    const frameSize = version === 4 ? syncsafe(body, offset + 4) : uint32(body, offset + 4)
    const frameStart = offset + frameHeaderBytes

    if (frameSize <= 0 || frameStart > body.byteLength) {
      break
    }

    const frameEnd = Math.min(body.byteLength, frameStart + frameSize)
    let frame = body.subarray(frameStart, frameEnd)

    if ((flags & unsyncFlag) !== 0) {
      frame = unsynchronize(frame)
    }

    applyFrame(id, frame, tags)

    if (frameEnd < frameStart + frameSize) {
      break
    }

    offset = frameEnd
  }

  await readMpeg(source, tags, id3HeaderBytes + tagSize)
}

function indexOfAscii(bytes: Uint8Array, text: string) {
  const limit = bytes.byteLength - text.length

  for (let index = 0; index <= limit; index += 1) {
    let matches = true

    for (let cursor = 0; cursor < text.length; cursor += 1) {
      if (bytes[index + cursor] !== text.charCodeAt(cursor)) {
        matches = false

        break
      }
    }

    if (matches) {
      return index
    }
  }

  return -1
}

function audioEntryMarker(body: Uint8Array) {
  let found = -1

  for (const type of audioEntryTypes) {
    const marker = indexOfAscii(body, type)

    if (marker >= 4 && (found < 0 || marker < found)) {
      found = marker
    }
  }

  return found
}

async function readStsd(source: ByteSource, tags: TrackTags, start: number, end: number) {
  const length = end - start

  if (length < sampleEntryBytes) {
    return
  }

  const body = await source.bytesAt(start, length)
  const marker = audioEntryMarker(body)

  if (marker < 4) {
    return
  }

  const entry = marker - 4

  if (entry + sampleEntryBytes > body.byteLength) {
    return
  }

  const channels = (body[entry + sampleEntryChannelsOffset] << 8) | body[entry + sampleEntryChannelsOffset + 1]
  const sampleRate = (body[entry + sampleEntryRateOffset] << 8) | body[entry + sampleEntryRateOffset + 1]

  if (sampleRate && !tags.sampleRate) {
    tags.sampleRate = sampleRate
  }

  if (channels && !tags.channels) {
    tags.channels = channels
  }
}

async function readDataPayload(source: ByteSource, tags: TrackTags, key: string, start: number, end: number) {
  const payload = await source.bytesAt(start, end - start)

  if (payload.byteLength <= dataPrefixBytes) {
    return
  }

  const content = payload.subarray(dataPrefixBytes)

  if (key === 'covr') {
    if (!tags.artwork && content.byteLength > 0) {
      tags.artwork = {
        mimeType: mimeOf(content),
        bytes: content.slice(),
      }
    }

    return
  }

  const field = textItemKeys[key]

  if (!field) {
    return
  }

  if (field === 'year') {
    assignYear(tags, decodeText(content, TextEncoding.Utf8))

    return
  }

  assignText(tags, field, decodeText(content, TextEncoding.Utf8))
}

async function readItem(source: ByteSource, tags: TrackTags, key: string, start: number, end: number) {
  let offset = start

  while (offset + atomHeaderBytes <= end) {
    const header = await source.bytesAt(offset, atomHeaderBytes)

    if (header.byteLength < atomHeaderBytes) {
      return
    }

    const size = uint32(header, 0)
    const type = ascii(header, 4, 4)

    if (size < atomHeaderBytes) {
      return
    }

    const next = offset + size

    if (type === 'data') {
      await readDataPayload(source, tags, key, offset + atomHeaderBytes, Math.min(next, end))
    }

    if (next <= offset) {
      return
    }

    offset = next
  }
}

async function walkMp4(source: ByteSource, tags: TrackTags, start: number, end: number) {
  let offset = start

  while (offset + atomHeaderBytes <= end) {
    const header = await source.bytesAt(offset, atomHeaderBytes)

    if (header.byteLength < atomHeaderBytes) {
      return
    }

    let size = uint32(header, 0)
    const type = ascii(header, 4, 4)
    let headerLength = atomHeaderBytes

    if (size === 1) {
      const wide = await source.bytesAt(offset + atomHeaderBytes, 8)

      if (wide.byteLength < 8 || uint32(wide, 0) !== 0) {
        return
      }

      size = uint32(wide, 4)
      headerLength = 16
    }

    if (size === 0) {
      size = end - offset
    }

    if (size < headerLength) {
      return
    }

    const next = offset + size
    const payloadStart = offset + headerLength
    let childStart = payloadStart

    if (type === 'meta') {
      childStart += metaPrefixBytes
    }

    const itemKey = textItemKeys[type] ? type : ''

    if (type === 'mvhd') {
      applyMvhd(await source.bytesAt(payloadStart, Math.min(next, end) - payloadStart), tags)
    } else if (itemKey || type === 'covr') {
      await readItem(source, tags, type, payloadStart, Math.min(next, end))
    } else if (type === 'stsd') {
      await readStsd(source, tags, payloadStart, Math.min(next, end))
    } else if (containerTypes.includes(type)) {
      await walkMp4(source, tags, childStart, Math.min(next, end))
    }

    if (next <= offset) {
      return
    }

    offset = next
  }
}

async function readMp4(source: ByteSource, tags: TrackTags) {
  const marker = await source.bytesAt(4, 4)

  if (ascii(marker, 0, 4) !== 'ftyp') {
    return
  }

  await walkMp4(source, tags, 0, source.size())
}

function applyMvhd(body: Uint8Array, tags: TrackTags) {
  if (body.byteLength < 20) {
    return
  }

  const version = body[0]
  let timescale = 0
  let duration = 0

  if (version === 0) {
    timescale = uint32(body, 12)
    duration = uint32(body, 16)
  } else if (version === 1 && body.byteLength >= 32) {
    timescale = uint32(body, 20)
    duration = uint32(body, 24) * 2 ** 32 + uint32(body, 28)
  }

  if (timescale > 0 && duration > 0) {
    tags.duration = duration / timescale
  }
}

function applyStreamInfo(body: Uint8Array, tags: TrackTags) {
  if (body.byteLength < streamInfoRateBytes) {
    return
  }

  const sampleRate = ((body[10] << 12) | (body[11] << 4) | (body[12] >> 4)) >>> 0
  const channels = ((body[12] & 0x0e) >> 1) + 1

  if (sampleRate) {
    tags.sampleRate = sampleRate
  }

  if (channels) {
    tags.channels = channels
  }

  if (body.byteLength < streamInfoSampleBytes || !sampleRate) {
    return
  }

  const samples = readBits(body, streamInfoSampleBit, streamInfoSampleBits)

  if (samples > 0) {
    tags.duration = samples / sampleRate
  }
}

function pictureOf(body: Uint8Array) {
  if (body.byteLength < pictureMetaBytes) {
    return undefined
  }

  let offset = 0
  const pictureType = uint32(body, offset)

  offset += 4
  const mimeLength = uint32(body, offset)

  offset += 4

  if (offset + mimeLength + 4 > body.byteLength) {
    return undefined
  }

  const mimeType = decodeText(body.subarray(offset, offset + mimeLength), TextEncoding.Latin1).trim()

  offset += mimeLength
  const descriptionLength = uint32(body, offset)

  offset += 4 + descriptionLength + 16

  if (offset + 4 > body.byteLength) {
    return undefined
  }

  const dataLength = uint32(body, offset)

  offset += 4

  if (offset + dataLength > body.byteLength) {
    return undefined
  }

  const bytes = body.subarray(offset, offset + dataLength)

  return {
    pictureType,
    mimeType: mimeType || mimeOf(bytes),
    bytes: bytes.slice(),
  }
}

function applyVorbis(body: Uint8Array, tags: TrackTags) {
  if (body.byteLength < 8) {
    return
  }

  const vendorLength = le32(body, 0)
  let offset = 4 + vendorLength

  if (offset + 4 > body.byteLength) {
    return
  }

  const count = le32(body, offset)

  offset += 4

  for (let index = 0; index < count; index += 1) {
    if (offset + 4 > body.byteLength) {
      return
    }

    const length = le32(body, offset)

    offset += 4

    if (offset + length > body.byteLength) {
      return
    }

    const comment = decodeText(body.subarray(offset, offset + length), TextEncoding.Utf8)
    const split = comment.indexOf('=')

    offset += length

    if (split <= 0) {
      continue
    }

    const key = comment.slice(0, split).toUpperCase()
    const value = comment.slice(split + 1)

    if (key === 'TITLE') {
      assignText(tags, 'title', value)
    } else if (key === 'ARTIST') {
      assignText(tags, 'artist', value)
    } else if (key === 'ALBUM') {
      assignText(tags, 'album', value)
    } else if (key === 'DATE') {
      assignYear(tags, value)
    }
  }
}

async function readFlac(source: ByteSource, tags: TrackTags) {
  const marker = await source.bytesAt(0, 4)

  if (ascii(marker, 0, 4) !== 'fLaC') {
    return
  }

  let offset = 4
  let pictureType = -1
  const fileSize = source.size()

  while (offset + flacBlockHeaderBytes <= fileSize) {
    const header = await source.bytesAt(offset, flacBlockHeaderBytes)

    if (header.byteLength < flacBlockHeaderBytes) {
      return
    }

    const isLast = (header[0] & 0x80) !== 0
    const blockType = header[0] & 0x7f
    const length = (header[1] << 16) | (header[2] << 8) | header[3]
    const bodyStart = offset + flacBlockHeaderBytes

    if (blockType === 0) {
      applyStreamInfo(await source.bytesAt(bodyStart, length), tags)
    } else if (blockType === 4) {
      applyVorbis(await source.bytesAt(bodyStart, length), tags)
    } else if (blockType === 6) {
      const picture = pictureOf(await source.bytesAt(bodyStart, length))
      const isFirst = pictureType < 0
      const isBetterCover = pictureType !== frontCoverType && picture?.pictureType === frontCoverType

      if (picture && (isFirst || isBetterCover)) {
        tags.artwork = {
          mimeType: picture.mimeType,
          bytes: picture.bytes,
        }
        pictureType = picture.pictureType
      }
    }

    offset = bodyStart + length

    if (isLast) {
      return
    }
  }
}

async function fillTags(handle: FileHandle, tags: TrackTags) {
  const source = new ByteSource(handle)
  const kind = await source.bytesAt(0, probeBytes)

  if (kind.byteLength >= 3 && ascii(kind, 0, 3) === 'ID3') {
    await readId3(source, tags)

    return
  }

  if (kind.byteLength >= probeBytes && ascii(kind, 4, 4) === 'ftyp') {
    await readMp4(source, tags)

    return
  }

  if (kind.byteLength >= 4 && ascii(kind, 0, 4) === 'fLaC') {
    await readFlac(source, tags)

    return
  }

  await readMpeg(source, tags, 0)
}

export async function readTrackTags(uri: string): Promise<TrackTags> {
  const tags: TrackTags = {}
  let handle: FileHandle | undefined

  try {
    handle = new File(uri).open(FileMode.ReadOnly)
    await fillTags(handle, tags)
  } catch {
    return tags
  } finally {
    if (handle) {
      handle.close()
    }
  }

  return tags
}
