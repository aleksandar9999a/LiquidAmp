const contentsByPath = new Map<string, string>()
const directories = new Set<string>()

class MockFile {
  private readonly path: string

  constructor(...parts: unknown[]) {
    this.path = parts.map((part) => String(part)).join('/')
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
    this.path = parts.map((part) => String(part)).join('/')
  }

  get exists() {
    return directories.has(this.path)
  }

  create() {
    directories.add(this.path)
  }
}

export function localizationFileModule() {
  return {
    Directory: MockDirectory,
    File: MockFile,
    Paths: {
      document: 'document',
    },
    contentsByPath,
  }
}

export function clearLocalizationFiles() {
  contentsByPath.clear()
  directories.clear()
}

export function replaceLocalizationFile(raw: string) {
  const path = [...contentsByPath.keys()][0]

  if (!path) {
    throw new Error('localization file was not written')
  }

  contentsByPath.set(path, raw)
}
