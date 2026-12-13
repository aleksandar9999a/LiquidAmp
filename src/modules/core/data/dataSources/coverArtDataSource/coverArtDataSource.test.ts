// DataSources
import { coverArts } from './coverArtDataSource'


const mockupCoverCount = 9
const coverNames = ['sunset', 'bloom', 'vinyl', 'planet', 'retro', 'aurora', 'bolt', 'matrix', 'venn']

describe('coverArtDataSource', () => {
  it('ships the nine covers from the mockup', () => {
    expect(coverArts).toHaveLength(mockupCoverCount)
  })

  it('keeps the mockup order from sunset to venn', () => {
    expect(coverArts.map((art) => art.name)).toEqual(coverNames)
  })
})
