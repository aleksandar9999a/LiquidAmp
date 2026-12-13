const contentsByPath = new Map<string, string>()
const directories = new Set<string>()

function joinPath(parts: unknown[]) {
  return parts.map((part) => String(part)).join('/')
}

class MockFile {
  private readonly path: string

  constructor(...parts: unknown[]) {
    this.path = joinPath(parts)
  }

  get uri() {
    return this.path
  }

  get exists() {
    return contentsByPath.has(this.path)
  }

  create(options?: { overwrite?: boolean }) {
    const canReplace = options?.overwrite === true

    if (contentsByPath.has(this.path) && !canReplace) {
      throw new Error('file exists')
    }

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
    this.path = joinPath(parts)
  }

  get exists() {
    return directories.has(this.path)
  }

  create() {
    directories.add(this.path)
  }
}

export function appDataFileModule() {
  return {
    Directory: MockDirectory,
    File: MockFile,
    Paths: {
      document: 'document',
    },
  }
}

export function clearAppDataFiles() {
  contentsByPath.clear()
  directories.clear()
}

export function seedAppDataFile(path: string, contents: string) {
  contentsByPath.set(path, contents)
}
