// Third-Party Libs
import { Directory, File, Paths } from 'expo-file-system'


const appDataFolderName = '.liquidamp'

export function appDataFile(name: string) {
  const folder = new Directory(Paths.document, appDataFolderName)

  if (!folder.exists) {
    folder.create({ intermediates: true, idempotent: true })
  }

  const hiddenFile = new File(Paths.document, appDataFolderName, name)
  const legacyFile = new File(Paths.document, name)

  if (legacyFile.exists && !hiddenFile.exists) {
    legacyFile.moveSync(hiddenFile)
  }

  return hiddenFile
}
