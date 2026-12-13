// Types
import { AudioFile } from '../../../domain/types/audioFile/audioFile'

// Third-Party Libs
import { Directory, File, Paths } from 'expo-file-system'
import { Platform } from 'react-native'


const audioExtensions = ['mp3', 'm4a', 'aac', 'wav', 'aif', 'aiff', 'flac']
const artworkFolderName = 'artwork'
const hashSeed = 5381
const hashMultiplier = 33
const fnvOffset = 2166136261
const fnvPrime = 16777619
const pngMimeType = 'image/png'
const pngExtension = 'png'
const jpegExtension = 'jpg'

function extensionOf(file: File) {
  const extension = file.extension
  const bare = extension.startsWith('.') ? extension.slice(1) : extension

  return bare.toLowerCase()
}

function isAudioFile(file: File) {
  return audioExtensions.includes(extensionOf(file))
}

function decoded(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function storedPath(root: Directory, file: File) {
  if (Platform.OS === 'android') {
    return file.uri
  }

  const rootUri = root.uri.endsWith('/') ? root.uri : `${root.uri}/`

  if (!file.uri.startsWith(rootUri)) {
    return decoded(file.name)
  }

  return decoded(file.uri.slice(rootUri.length))
}

function walk(root: Directory, directory: Directory): AudioFile[] {
  const files: AudioFile[] = []

  for (const child of directory.list()) {
    if (child.name.startsWith('.')) {
      continue
    }

    if (child instanceof Directory) {
      files.push(...walk(root, child))

      continue
    }

    if (!isAudioFile(child)) {
      continue
    }

    files.push({
      path: storedPath(root, child),
      name: decoded(child.name),
      size: child.size,
    })
  }

  return files
}

export function libraryRoot(folderUri?: string) {
  if (Platform.OS === 'ios') {
    return new Directory(Paths.document)
  }

  if (Platform.OS === 'android' && folderUri) {
    return new Directory(folderUri)
  }

  return undefined
}

export function listAudioFiles(root: Directory) {
  return walk(root, root)
}

export function uriFor(path: string) {
  if (Platform.OS === 'android') {
    return path
  }

  return new File(Paths.document, path).uri
}

function hashPath(path: string) {
  let first = hashSeed
  let second = fnvOffset

  for (let index = 0; index < path.length; index += 1) {
    const code = path.charCodeAt(index)

    first = Math.imul(first, hashMultiplier) + code
    second = Math.imul(second ^ code, fnvPrime)
  }

  return `${(first >>> 0).toString(16)}${(second >>> 0).toString(16)}`
}

function artworkFile(name: string) {
  return new File(Paths.cache, artworkFolderName, name)
}

export function artworkNameFor(path: string, mimeType: string) {
  const extension = mimeType === pngMimeType ? pngExtension : jpegExtension

  return `${hashPath(path)}.${extension}`
}

export function cacheArtwork(name: string, bytes: Uint8Array) {
  const folder = new Directory(Paths.cache, artworkFolderName)

  if (!folder.exists) {
    folder.create({ intermediates: true, idempotent: true })
  }

  const file = artworkFile(name)

  file.create({ overwrite: true })
  file.writeSync(bytes)
}

export function hasCachedArtwork(name: string) {
  return artworkFile(name).exists
}

export function artworkFileUri(name: string) {
  return artworkFile(name).uri
}

export async function pickLibraryFolder() {
  try {
    const directory = await Directory.pickDirectoryAsync()

    return directory.uri
  } catch {
    return undefined
  }
}
