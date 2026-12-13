const contentsByPath = new Map<string, string>()
const directories = new Set<string>()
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

export function sessionFileModule() {
  return {
    Directory: MockDirectory,
    File: MockFile,
    Paths: {
      document: 'document',
    },
  }
}

export function clearSessionFiles() {
  contentsByPath.clear()
  directories.clear()
}

export function storedSession() {
  return contentsByPath.get(sessionPath) ?? ''
}

export function replaceSessionFile(raw: string) {
  contentsByPath.set(sessionPath, raw)
}
