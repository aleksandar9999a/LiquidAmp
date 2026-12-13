type StoredEntry = {
  isDirectory: boolean
  size: number
  contents: string
  bytes?: Uint8Array<ArrayBufferLike>
}

const entries = new Map<string, StoredEntry>()

let pickedUri = ''
let openedHandles = 0

type WatchCallback = () => void

const watchers = new Map<string, Set<WatchCallback>>()
const removedWatchPaths: string[] = []

function joinPath(parts: unknown[]) {
  return parts.map((part) => String(part)).join('/')
}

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
  }
}

class MockFile {
  private readonly path: string

  constructor(...parts: unknown[]) {
    this.path = joinPath(parts)
  }

  get uri() {
    return this.path
  }

  get name() {
    const name = this.path.split('/').pop()

    return name ?? ''
  }

  get extension() {
    const dot = this.name.lastIndexOf('.')

    if (dot <= 0) {
      return ''
    }

    return this.name.slice(dot)
  }

  get size() {
    return entries.get(this.path)?.size ?? 0
  }

  get exists() {
    const entry = entries.get(this.path)

    return Boolean(entry) && !entry?.isDirectory
  }

  create(options?: { overwrite?: boolean }) {
    const current = entries.get(this.path)
    const canReplace = options?.overwrite === true

    if (current && !canReplace) {
      throw new Error('file exists')
    }

    if (!current) {
      entries.set(this.path, { isDirectory: false, size: 0, contents: '' })
    }
  }

  open() {
    openedHandles += 1

    return new MockHandle(entries.get(this.path)?.bytes ?? new Uint8Array())
  }

  writeSync(contents: string | Uint8Array) {
    if (contents instanceof Uint8Array) {
      entries.set(this.path, {
        isDirectory: false,
        size: contents.byteLength,
        contents: '',
        bytes: contents,
      })

      return
    }

    const current = entries.get(this.path)

    entries.set(this.path, {
      isDirectory: false,
      size: current?.size ?? contents.length,
      contents,
    })
  }

  textSync() {
    return entries.get(this.path)?.contents ?? ''
  }

  moveSync(destination: MockFile) {
    const current = entries.get(this.path)

    if (!current) {
      return
    }

    entries.delete(this.path)
    entries.set(destination.path, current)
  }
}

class MockDirectory {
  private readonly path: string

  constructor(...parts: unknown[]) {
    this.path = joinPath(parts)
  }

  static async pickDirectoryAsync() {
    if (!pickedUri) {
      throw new Error('cancelled')
    }

    return new MockDirectory(pickedUri)
  }

  get uri() {
    return this.path
  }

  get name() {
    const name = this.path.split('/').pop()

    return name ?? ''
  }

  get exists() {
    return entries.get(this.path)?.isDirectory === true
  }

  create() {
    entries.set(this.path, { isDirectory: true, size: 0, contents: '' })
  }

  watch(callback: WatchCallback) {
    const path = this.path
    const current = watchers.get(path) ?? new Set<WatchCallback>()

    current.add(callback)
    watchers.set(path, current)

    return {
      remove: () => {
        current.delete(callback)
        removedWatchPaths.push(path)

        if (current.size === 0) {
          watchers.delete(path)
        }
      },
    }
  }

  list() {
    const prefix = `${this.path}/`
    const names = new Set<string>()
    const children: (MockDirectory | MockFile)[] = []

    for (const key of entries.keys()) {
      if (!key.startsWith(prefix)) {
        continue
      }

      const rest = key.slice(prefix.length)
      const name = rest.split('/')[0]

      if (!name || names.has(name)) {
        continue
      }

      names.add(name)
      const childPath = `${this.path}/${name}`
      const direct = entries.get(childPath)
      const isDirectory = rest.includes('/') || direct?.isDirectory === true

      if (isDirectory) {
        children.push(new MockDirectory(childPath))

        continue
      }

      children.push(new MockFile(childPath))
    }

    return children
  }
}

export function libraryFolderModule() {
  return {
    Directory: MockDirectory,
    File: MockFile,
    FileMode: {
      ReadOnly: 'r',
    },
    Paths: {
      cache: 'cache',
      document: 'document',
    },
  }
}

export function clearLibraryFiles() {
  entries.clear()
  watchers.clear()
  removedWatchPaths.length = 0
  pickedUri = ''
  openedHandles = 0
}

export function emitLibraryWatch(path: string) {
  const current = watchers.get(path)

  if (!current) {
    return
  }

  for (const callback of current) {
    callback()
  }
}

export function watchedPaths() {
  return [...watchers.keys()]
}

export function droppedWatchPaths() {
  return [...removedWatchPaths]
}

export function fileOpenCount() {
  return openedHandles
}

export function dropLibraryFile(path: string) {
  entries.delete(path)
}

export function seedLibraryFile(path: string, size: number) {
  entries.set(path, { isDirectory: false, size, contents: '' })
}

export function seedLibraryBytes(path: string, bytes: Uint8Array, size = bytes.byteLength) {
  entries.set(path, { isDirectory: false, size, contents: '', bytes })
}

export function setPickedDirectory(uri: string) {
  pickedUri = uri
}
