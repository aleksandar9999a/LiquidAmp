const contentsByPath = new Map<string, string>()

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
}

export function themeFileModule() {
  return {
    File: MockFile,
    Paths: {
      document: 'document',
    },
    contentsByPath,
  }
}

export function clearThemeFiles() {
  contentsByPath.clear()
}

export function replaceThemeFile(raw: string) {
  const path = [...contentsByPath.keys()][0]

  if (path === undefined) {
    throw new Error('theme file was not written')
  }

  contentsByPath.set(path, raw)
}
