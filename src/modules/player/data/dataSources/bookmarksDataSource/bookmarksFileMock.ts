const contentsByPath = new Map<string, string>()

class MockFile {
  private readonly path: string

  constructor(...parts: unknown[]) {
    this.path = parts.map((part) => String(part)).join('/')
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
}

export function bookmarksFileModule() {
  return {
    File: MockFile,
    Paths: {
      document: 'document',
    },
  }
}

export function clearBookmarkFiles() {
  contentsByPath.clear()
}

export function storedBookmarks() {
  return contentsByPath.get('document/bookmarks.json') ?? ''
}

export function replaceBookmarksFile(raw: string) {
  contentsByPath.set('document/bookmarks.json', raw)
}
