// DataSources
import { motionCurve } from './motionDataSource'


describe('motionDataSource', () => {
  it('shares the sheet curve from the mockup', () => {
    expect(motionCurve).toEqual([0.2, 0.5, 0.7, 1])
  })
})
