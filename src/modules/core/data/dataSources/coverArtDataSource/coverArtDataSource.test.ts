// DataSources
import { coverArts } from './coverArtDataSource'


const mockupCoverCount = 9
const matrixDotCount = 64

describe('coverArtDataSource', () => {
  it('ships the nine covers from the mockup', () => {
    expect(coverArts).toHaveLength(mockupCoverCount)
  })

  it('starts with the sunset that fades from violet to orange', () => {
    const colors = coverArts[0].stops.map((coverStop) => coverStop.color)

    expect(colors).toEqual(['#140629', '#3D0F5E', '#A3206B', '#FF7A18'])
  })

  it('stripes the lower half of the sunset sun', () => {
    expect(coverArts[0].bands).toHaveLength(10)
  })

  it('draws the LED matrix as an eight by eight grid over a glow', () => {
    expect(coverArts[7].shapes).toHaveLength(matrixDotCount + 1)
  })

  it('keeps every gradient stop between zero and one', () => {
    const offsets = coverArts.flatMap((art) => [
      ...art.stops.map((coverStop) => coverStop.offset),
      ...art.shapes.flatMap((shape) => shape.stops.map((coverStop) => coverStop.offset)),
    ])

    expect(offsets.every((offset) => offset >= 0 && offset <= 1)).toBe(true)
  })
})
