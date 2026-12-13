const contentsByPath = new Map<string, string>()
const directories = new Set<string>()
const bookmarksPath = 'document/.liquidamp/bookmarks.json'
const sessionPath = 'document/.liquidamp/session.json'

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

  create() {
    if (!contentsByPath.has(this.path)) {
      contentsByPath.set(this.path, '')
    }
  }

  writeSync(contents: string) {
    contentsByPath.set(this.path, contents)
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
      document: 'document',
    },
  }
}

export function clearBookmarkFiles() {
  contentsByPath.clear()
  directories.clear()
}

export function storedBookmarks() {
  return contentsByPath.get(bookmarksPath) ?? ''
}

export function replaceBookmarksFile(raw: string) {
  contentsByPath.set(bookmarksPath, raw)
}

export function seedStoredFile(path: string) {
  contentsByPath.set(path, '')
}

export function storedSession() {
  return contentsByPath.get(sessionPath) ?? ''
}
