// Modules
import { Track } from '@/core'

// Third-Party Libs
import { proxy } from 'valtio'


export const libraryState = proxy({
  songs: [] as Track[],
  isScanning: false,
  folderUri: undefined as string | undefined,
})
