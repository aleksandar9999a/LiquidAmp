const contentsByPath = new Map<string, string>()
const sizesByPath = new Map<string, number>()
const directories = new Set<string>()
const bookmarksPath = 'document/.liquidamp/bookmarks.json'
const sessionPath = 'document/.liquidamp/session.json'
let copies = 0

class MockFile {
  private readonly path: string

  constructor(...parts: unknown[]) {
    this.path = parts.map((part) => String(part)).join('/')
  }

  get uri() {
    return this.path
  }

  get exists() {
    return contentsByPath.has(this.path)
  }

  get size() {
    return sizesByPath.get(this.path) ?? 0
  }

  create() {
    if (!contentsByPath.has(this.path)) {
      contentsByPath.set(this.path, '')
      sizesByPath.set(this.path, 0)
    }
  }

  writeSync(contents: string) {
    contentsByPath.set(this.path, contents)
    sizesByPath.set(this.path, contents.length)
  }

  delete() {
    contentsByPath.delete(this.path)
    sizesByPath.delete(this.path)
  }

  async copy(destination: MockFile) {
    copies += 1
    contentsByPath.set(destination.path, contentsByPath.get(this.path) ?? '')
    sizesByPath.set(destination.path, sizesByPath.get(this.path) ?? 0)
  }

  textSync() {
    return contentsByPath.get(this.path) ?? ''
  }

  moveSync(destination: MockFile) {
    if (!contentsByPath.has(this.path)) {
      return
    }

    const contents = contentsByPath.get(this.path) ?? ''

    contentsByPath.delete(this.path)
    contentsByPath.set(destination.path, contents)
  }
}

class MockDirectory {
  private readonly path: string

  constructor(...parts: unknown[]) {
    this.path = parts.map((part) => String(part)).join('/')
  }

  get exists() {
    return directories.has(this.path)
  }

  create() {
    directories.add(this.path)
  }
}

export function bookmarksFileModule() {
  return {
    Directory: MockDirectory,
    File: MockFile,
    Paths: {
      cache: 'cache',
      document: 'document',
    },
  }
}

export function clearBookmarkFiles() {
  contentsByPath.clear()
  sizesByPath.clear()
  directories.clear()
  copies = 0
}

export function fileCopyCount() {
  return copies
}

export function storedBookmarks() {
  return contentsByPath.get(bookmarksPath) ?? ''
}

export function replaceBookmarksFile(raw: string) {
  contentsByPath.set(bookmarksPath, raw)
}

export function seedStoredFile(path: string, size = 1) {
  contentsByPath.set(path, '')
  sizesByPath.set(path, size)
}

export function storedSession() {
  return contentsByPath.get(sessionPath) ?? ''
}
