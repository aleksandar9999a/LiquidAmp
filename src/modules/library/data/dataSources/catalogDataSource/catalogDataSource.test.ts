// DataSources
import { libraryState } from './catalogDataSource'


describe('catalogDataSource', () => {
  it('starts with no songs', () => {
    expect(libraryState.songs).toEqual([])
    expect(libraryState.isScanning).toBe(false)
    expect(libraryState.folderUri).toBeUndefined()
  })
})
