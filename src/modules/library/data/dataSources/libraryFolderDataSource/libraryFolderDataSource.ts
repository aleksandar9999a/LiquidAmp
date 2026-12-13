// Types
import { AudioFile } from '../../../domain/types/audioFile/audioFile'

// Third-Party Libs
import { Directory, File, Paths } from 'expo-file-system'
import { Platform } from 'react-native'


const audioExtensions = ['mp3', 'm4a', 'aac', 'wav', 'aif', 'aiff', 'flac']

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

export async function pickLibraryFolder() {
  try {
    const directory = await Directory.pickDirectoryAsync()

    return directory.uri
  } catch {
    return undefined
  }
}
