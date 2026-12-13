let stored: Uint8Array<ArrayBufferLike> = new Uint8Array()
let closeCount = 0

class MockHandle {
  offset: number | null = 0
  private isClosed = false

  constructor(private readonly bytes: Uint8Array) {}

  get size() {
    if (this.isClosed) {
      return null
    }

    return this.bytes.byteLength
  }

  async readBytes(length: number) {
    if (this.isClosed || this.offset === null) {
      throw new Error('closed')
    }

    const start = this.offset
    const end = Math.min(this.bytes.byteLength, start + length)
    const slice = this.bytes.slice(start, Math.max(start, end))

    this.offset = end

    return slice
  }

  close() {
    this.isClosed = true
    this.offset = null
    closeCount += 1
  }
}

class MockFile {
  open() {
    return new MockHandle(stored)
  }
}

export function trackTagsFileModule() {
  return {
    File: MockFile,
    FileMode: {
      ReadOnly: 'r',
    },
  }
}

export function setTrackTagsBytes(bytes: Uint8Array) {
  stored = bytes
}

export function trackTagsCloseCount() {
  return closeCount
}

export function resetTrackTagsFile() {
  stored = new Uint8Array()
  closeCount = 0
}
