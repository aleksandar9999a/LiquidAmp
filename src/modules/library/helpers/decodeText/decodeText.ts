export enum TextEncoding {
  Latin1 = 'latin1',
  Utf8 = 'utf8',
  Utf16 = 'utf16',
  Utf16Be = 'utf16be',
}


const chunkSize = 4096
const utf8TwoByte = 0xe0
const utf8ThreeByte = 0xf0
const highSurrogateStart = 0xd800
const highSurrogateEnd = 0xdbff
const lowSurrogateStart = 0xdc00
const lowSurrogateEnd = 0xdfff
const bomBeFirst = 0xfe
const bomBeSecond = 0xff
const bomLeFirst = 0xff
const bomLeSecond = 0xfe

function decodeLatin1(bytes: Uint8Array) {
  let text = ''

  for (let offset = 0; offset < bytes.byteLength; offset += chunkSize) {
    const end = Math.min(bytes.byteLength, offset + chunkSize)
    let chunk = ''

    for (let index = offset; index < end; index += 1) {
      chunk += String.fromCharCode(bytes[index])
    }

    text += chunk
  }

  return text
}

function decodeUtf8(bytes: Uint8Array) {
  let text = ''
  let index = 0

  while (index < bytes.byteLength) {
    const first = bytes[index]

    if (first < 0x80) {
      text += String.fromCharCode(first)
      index += 1

      continue
    }

    if (first < utf8TwoByte && index + 1 < bytes.byteLength) {
      const point = ((first & 0x1f) << 6) | (bytes[index + 1] & 0x3f)

      text += String.fromCharCode(point)
      index += 2

      continue
    }

    if (first < utf8ThreeByte && index + 2 < bytes.byteLength) {
      const point = ((first & 0x0f) << 12) | ((bytes[index + 1] & 0x3f) << 6) | (bytes[index + 2] & 0x3f)

      text += String.fromCharCode(point)
      index += 3

      continue
    }

    if (index + 3 < bytes.byteLength) {
      const point = ((first & 0x07) << 18) | ((bytes[index + 1] & 0x3f) << 12) | ((bytes[index + 2] & 0x3f) << 6) | (bytes[index + 3] & 0x3f)

      text += String.fromCodePoint(point)
      index += 4

      continue
    }

    index += 1
  }

  return text
}

function codeUnit(bytes: Uint8Array, offset: number, isBigEndian: boolean) {
  const high = isBigEndian ? bytes[offset] : bytes[offset + 1]
  const low = isBigEndian ? bytes[offset + 1] : bytes[offset]

  return (high << 8) | low
}

function decodeUtf16(bytes: Uint8Array, isBigEndian: boolean, acceptsBom: boolean) {
  let offset = 0
  let endian = isBigEndian

  if (acceptsBom && bytes.byteLength >= 2 && bytes[0] === bomBeFirst && bytes[1] === bomBeSecond) {
    endian = true
    offset = 2
  } else if (acceptsBom && bytes.byteLength >= 2 && bytes[0] === bomLeFirst && bytes[1] === bomLeSecond) {
    endian = false
    offset = 2
  }

  let text = ''

  while (offset + 1 < bytes.byteLength) {
    const unit = codeUnit(bytes, offset, endian)

    offset += 2

    if (unit >= highSurrogateStart && unit <= highSurrogateEnd && offset + 1 < bytes.byteLength) {
      const next = codeUnit(bytes, offset, endian)

      if (next >= lowSurrogateStart && next <= lowSurrogateEnd) {
        const point = 0x10000 + ((unit - highSurrogateStart) << 10) + (next - lowSurrogateStart)

        text += String.fromCodePoint(point)
        offset += 2

        continue
      }
    }

    text += String.fromCharCode(unit)
  }

  return text
}

export function decodeText(bytes: Uint8Array, encoding: TextEncoding) {
  if (encoding === TextEncoding.Latin1) {
    return decodeLatin1(bytes)
  }

  if (encoding === TextEncoding.Utf8) {
    return decodeUtf8(bytes)
  }

  if (encoding === TextEncoding.Utf16Be) {
    return decodeUtf16(bytes, true, false)
  }

  return decodeUtf16(bytes, false, true)
}
