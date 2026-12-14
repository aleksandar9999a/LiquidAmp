// DataSources
import { resetTrackTagsFile, setTrackTagsBytes, trackTagsCloseCount } from './trackTagsFileMock'
import { readTrackTags } from './trackTagsDataSource'


jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('./trackTagsFileMock')

  return mock.trackTagsFileModule()
})

const utf8Encoding = 3
const utf16Encoding = 1
const id3v23 = 3
const id3v24 = 4
const frontCover = 3
const jpeg = Uint8Array.of(0xff, 0xd8, 0xff, 0xd9)
const png = Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)
const mpegStereo = Uint8Array.of(0xff, 0xfb, 0x90, 0x00)
const mpegMono = Uint8Array.of(0xff, 0xfb, 0x90, 0xc0)

function concat(parts: Uint8Array[]) {
  const length = parts.reduce((sum, part) => sum + part.byteLength, 0)
  const out = new Uint8Array(length)
  let offset = 0

  parts.forEach((part) => {
    out.set(part, offset)
    offset += part.byteLength
  })

  return out
}

function u32(value: number) {
  return Uint8Array.of((value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff)
}

function le32(value: number) {
  return Uint8Array.of(value & 0xff, (value >>> 8) & 0xff, (value >>> 16) & 0xff, (value >>> 24) & 0xff)
}

function syncsafe(value: number) {
  return Uint8Array.of((value >> 21) & 0x7f, (value >> 14) & 0x7f, (value >> 7) & 0x7f, value & 0x7f)
}

function ascii(text: string) {
  const bytes = new Uint8Array(text.length)

  for (let index = 0; index < text.length; index += 1) {
    bytes[index] = text.charCodeAt(index)
  }

  return bytes
}

function utf8(text: string) {
  return Uint8Array.from(new TextEncoder().encode(text))
}

function utf16(text: string) {
  const bytes = new Uint8Array(2 + text.length * 2)

  bytes[0] = 0xff
  bytes[1] = 0xfe

  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index)

    bytes[2 + index * 2] = code & 0xff
    bytes[3 + index * 2] = (code >> 8) & 0xff
  }

  return bytes
}

function textFrame(id: string, payload: Uint8Array, encoding: number, version: number) {
  const body = concat([Uint8Array.of(encoding), payload])
  const size = version === id3v24 ? syncsafe(body.byteLength) : u32(body.byteLength)

  return concat([ascii(id), size, Uint8Array.of(0, 0), body])
}

function id3(version: number, frames: Uint8Array, tail = new Uint8Array()) {
  return concat([ascii('ID3'), Uint8Array.of(version, 0, 0), syncsafe(frames.byteLength), frames, tail])
}

function apicFrame(version: number, image: Uint8Array) {
  const body = concat([
    Uint8Array.of(0),
    ascii('image/jpeg'),
    Uint8Array.of(0, frontCover, 0),
    image,
  ])
  const size = version === id3v24 ? syncsafe(body.byteLength) : u32(body.byteLength)

  return concat([ascii('APIC'), size, Uint8Array.of(0, 0), body])
}

function atom(type: string, payload: Uint8Array) {
  return concat([u32(8 + payload.byteLength), ascii(type), payload])
}

function atomBytes(type: Uint8Array, payload: Uint8Array) {
  return concat([u32(8 + payload.byteLength), type, payload])
}

function dataAtom(payload: Uint8Array) {
  return atom('data', concat([u32(1), u32(0), payload]))
}

function copyright(name: string) {
  const type = new Uint8Array(4)

  type[0] = 0xa9
  type.set(ascii(name), 1)

  return type
}

function mp4a(sampleRate: number, channels: number) {
  return audioEntry('mp4a', sampleRate, channels)
}

function alac(sampleRate: number, channels: number) {
  return audioEntry('alac', sampleRate, channels)
}

function audioEntry(type: string, sampleRate: number, channels: number) {
  const entry = new Uint8Array(36)

  entry.set(u32(36), 0)
  entry.set(ascii(type), 4)
  entry[25] = channels
  entry[32] = (sampleRate >> 8) & 0xff
  entry[33] = sampleRate & 0xff

  return entry
}

function stsd(entry: Uint8Array) {
  const payload = new Uint8Array(8 + entry.byteLength)

  payload[7] = 1
  payload.set(entry, 8)

  return atom('stsd', payload)
}

function flacBlock(type: number, body: Uint8Array, isLast: boolean) {
  const header = new Uint8Array(4)

  header[0] = (isLast ? 0x80 : 0) | type
  header[1] = (body.byteLength >> 16) & 0xff
  header[2] = (body.byteLength >> 8) & 0xff
  header[3] = body.byteLength & 0xff

  return concat([header, body])
}

function streamInfo(sampleRate: number, channels: number) {
  const data = new Uint8Array(34)
  const channelField = (channels - 1) & 7

  data[10] = (sampleRate >> 12) & 0xff
  data[11] = (sampleRate >> 4) & 0xff
  data[12] = ((sampleRate & 0xf) << 4) | (channelField << 1)

  return data
}

function writeBits(bytes: Uint8Array, start: number, width: number, value: number) {
  for (let bit = 0; bit < width; bit += 1) {
    const fromTop = width - 1 - bit
    const on = Math.floor(value / 2 ** fromTop) % 2 === 1
    const at = start + bit
    const index = Math.floor(at / 8)
    const mask = 1 << (7 - (at % 8))

    if (on) {
      bytes[index] |= mask
    }
  }
}

function comment(key: string, value: string) {
  const text = ascii(`${key}=${value}`)

  return concat([le32(text.byteLength), text])
}

function vorbis(pairs: [string, string][]) {
  const vendor = ascii('liquidamp')
  const comments = pairs.map(([key, value]) => comment(key, value))

  return concat([le32(vendor.byteLength), vendor, le32(pairs.length), ...comments])
}

function picture(type: number, mime: string, image: Uint8Array) {
  const mimeBytes = ascii(mime)

  return concat([
    u32(type),
    u32(mimeBytes.byteLength),
    mimeBytes,
    u32(0),
    u32(1),
    u32(1),
    u32(24),
    u32(0),
    u32(image.byteLength),
    image,
  ])
}

async function tagsFrom(bytes: Uint8Array) {
  setTrackTagsBytes(bytes)

  return readTrackTags('song')
}

describe('trackTagsDataSource', () => {
  beforeEach(() => {
    resetTrackTagsFile()
  })

  it('reads ID3v2.3 text frames', async () => {
    const frames = concat([
      textFrame('TIT2', ascii('Neon Rain'), utf8Encoding, id3v23),
      textFrame('TPE1', ascii('Kilowatt Kids'), utf8Encoding, id3v23),
      textFrame('TALB', ascii('Overdrive'), utf8Encoding, id3v23),
      textFrame('TYER', ascii('1999'), utf8Encoding, id3v23),
    ])
    const tags = await tagsFrom(id3(id3v23, frames))

    expect(tags.title).toBe('Neon Rain')
    expect(tags.artist).toBe('Kilowatt Kids')
    expect(tags.album).toBe('Overdrive')
    expect(tags.year).toBe(1999)
  })

  it('reads ID3v2.4 with syncsafe frame sizes and UTF-8', async () => {
    const title = 'Café '.repeat(20).trim()
    const tags = await tagsFrom(id3(id3v24, textFrame('TIT2', utf8(title), utf8Encoding, id3v24)))

    expect(tags.title).toBe(title)
  })

  it('reads UTF-16 with a BOM', async () => {
    const tags = await tagsFrom(id3(id3v23, textFrame('TIT2', utf16('Neon'), utf16Encoding, id3v23)))

    expect(tags.title).toBe('Neon')
  })

  it('reads the year from TDRC', async () => {
    const tags = await tagsFrom(id3(id3v24, textFrame('TDRC', ascii('2024-05-01'), utf8Encoding, id3v24)))

    expect(tags.year).toBe(2024)
  })

  it('reads the APIC cover', async () => {
    const tags = await tagsFrom(id3(id3v23, apicFrame(id3v23, jpeg)))

    expect(tags.artwork?.mimeType).toBe('image/jpeg')
    expect(tags.artwork?.bytes).toEqual(jpeg)
  })

  it('reads MP4 tags and the cover', async () => {
    const ilst = atom('ilst', concat([
      atomBytes(copyright('nam'), dataAtom(utf8('Neon'))),
      atomBytes(copyright('ART'), dataAtom(utf8('Ada'))),
      atomBytes(copyright('alb'), dataAtom(utf8('Harbor'))),
      atomBytes(copyright('day'), dataAtom(utf8('2024'))),
      atom('covr', dataAtom(jpeg)),
    ]))
    const file = concat([
      atom('ftyp', ascii('M4A ')),
      atom('moov', atom('udta', atom('meta', concat([u32(0), ilst])))),
    ])
    const tags = await tagsFrom(file)

    expect(tags.title).toBe('Neon')
    expect(tags.artist).toBe('Ada')
    expect(tags.album).toBe('Harbor')
    expect(tags.year).toBe(2024)
    expect(tags.artwork?.bytes).toEqual(jpeg)
  })

  it('reads FLAC comments and the picture', async () => {
    const comments = vorbis([
      ['TITLE', 'Neon'],
      ['ARTIST', 'Ada'],
      ['ALBUM', 'Harbor'],
      ['DATE', '2024-05-01'],
    ])
    const file = concat([
      ascii('fLaC'),
      flacBlock(4, comments, false),
      flacBlock(6, picture(0, 'image/png', png), false),
      flacBlock(6, picture(frontCover, 'image/jpeg', jpeg), true),
    ])
    const tags = await tagsFrom(file)

    expect(tags.title).toBe('Neon')
    expect(tags.artist).toBe('Ada')
    expect(tags.album).toBe('Harbor')
    expect(tags.year).toBe(2024)
    expect(tags.artwork?.mimeType).toBe('image/jpeg')
    expect(tags.artwork?.bytes).toEqual(jpeg)
  })

  it('reads the MPEG sample rate and channel count', async () => {
    const tags = await tagsFrom(concat([id3(id3v23, new Uint8Array()), mpegStereo]))

    expect(tags.sampleRate).toBe(44100)
    expect(tags.channels).toBe(2)
  })

  it('reads a mono MPEG channel count', async () => {
    const tags = await tagsFrom(concat([id3(id3v23, new Uint8Array()), mpegMono]))

    expect(tags.channels).toBe(1)
  })

  it('reads the MP4 sample rate and channel count', async () => {
    const trak = atom('trak', atom('mdia', atom('minf', atom('stbl', stsd(mp4a(48000, 2))))))
    const file = concat([atom('ftyp', ascii('M4A ')), atom('moov', trak)])
    const tags = await tagsFrom(file)

    expect(tags.sampleRate).toBe(48000)
    expect(tags.channels).toBe(2)
  })

  it('reads an ALAC sample rate and channel count', async () => {
    const trak = atom('trak', atom('mdia', atom('minf', atom('stbl', stsd(alac(48000, 2))))))
    const file = concat([atom('ftyp', ascii('M4A ')), atom('moov', trak)])
    const tags = await tagsFrom(file)

    expect(tags.sampleRate).toBe(48000)
    expect(tags.channels).toBe(2)
  })

  it('reads the FLAC sample rate and channel count', async () => {
    const file = concat([ascii('fLaC'), flacBlock(0, streamInfo(44100, 2), true)])
    const tags = await tagsFrom(file)

    expect(tags.sampleRate).toBe(44100)
    expect(tags.channels).toBe(2)
  })

  it('returns empty tags for an unknown file', async () => {
    const tags = await tagsFrom(Uint8Array.of(1, 2, 3, 4, 5, 6, 7, 8))

    expect(tags).toEqual({})
  })

  it('returns partial tags for a truncated file', async () => {
    const frame = textFrame('TIT2', ascii('Partial'), utf8Encoding, id3v23)
    const header = concat([ascii('ID3'), Uint8Array.of(id3v23, 0, 0), syncsafe(frame.byteLength + 40)])
    const tags = await tagsFrom(concat([header, frame]))

    expect(tags.title).toBe('Partial')
    expect(tags.artist).toBeUndefined()
  })

  it('closes the handle after reading', async () => {
    await tagsFrom(id3(id3v23, textFrame('TIT2', ascii('Neon'), utf8Encoding, id3v23)))

    expect(trackTagsCloseCount()).toBe(1)
  })

  it('reads an MPEG duration from the Xing header', async () => {
    const frames = 250
    const side = new Uint8Array(32)
    const file = concat([Uint8Array.of(0xff, 0xfb, 0x94, 0x00), side, ascii('Xing'), u32(1), u32(frames)])
    const tags = await tagsFrom(file)

    expect(tags.sampleRate).toBe(48000)
    expect(tags.duration).toBe(6)
  })

  it('reads an MPEG duration from a constant bitrate', async () => {
    const file = new Uint8Array(16000)

    file.set(Uint8Array.of(0xff, 0xfb, 0x94, 0x00), 0)
    const tags = await tagsFrom(file)

    expect(tags.duration).toBe(1)
  })

  it('reads an MP4 duration', async () => {
    const body = new Uint8Array(20)

    body.set(u32(48000), 12)
    body.set(u32(48000 * 6), 16)
    const file = concat([atom('ftyp', ascii('M4A ')), atom('moov', atom('mvhd', body))])
    const tags = await tagsFrom(file)

    expect(tags.duration).toBe(6)
  })

  it('reads a FLAC duration', async () => {
    const info = streamInfo(44100, 2)

    writeBits(info, 108, 36, 44100 * 6)
    const file = concat([ascii('fLaC'), flacBlock(0, info, true)])
    const tags = await tagsFrom(file)

    expect(tags.sampleRate).toBe(44100)
    expect(tags.duration).toBe(6)
  })
})
