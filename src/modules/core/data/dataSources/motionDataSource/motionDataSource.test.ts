// DataSources
import { motionCurve, motionFor } from './motionDataSource'


describe('motionDataSource', () => {
  it('fades content in over 220 ms while it rises 8 points', () => {
    const motion = motionFor(false)

    expect([motion.entranceMs, motion.entranceShift]).toEqual([220, 8])
  })

  it('lets each next block start 40 ms later', () => {
    expect(motionFor(false).staggerMs).toBe(40)
  })

  it('keeps a hidden screen at half strength, so a return never starts empty', () => {
    expect(motionFor(false).returnFloor).toBe(0.5)
  })

  it('grows the player from 90 percent when it opens from the mini player', () => {
    expect(motionFor(false).expandScale).toBe(0.9)
  })

  it('swaps content over 280 ms with a 28 point slide', () => {
    const motion = motionFor(false)

    expect([motion.swapMs, motion.swapShift]).toEqual([280, 28])
  })

  it('grows a held slider thumb by 15 percent', () => {
    expect(motionFor(false).holdScale).toBe(1.15)
  })

  it('lets the sheet stretch 14 points past its ends', () => {
    expect(motionFor(false).stretchLimit).toBe(14)
  })

  it('keeps only a short fade and the mark flash under Reduce Motion', () => {
    expect(motionFor(true)).toEqual({
      entranceMs: 160,
      entranceShift: 0,
      staggerMs: 0,
      returnFloor: 0.5,
      expandMs: 160,
      expandScale: 1,
      expandShift: 0,
      swapMs: 160,
      swapShift: 0,
      slideMs: 0,
      flashMs: 520,
      dropShift: 0,
      holdScale: 1,
      stretchLimit: 0,
      isReduced: true,
    })
  })

  it('shares the sheet curve from the mockup', () => {
    expect(motionCurve).toEqual([0.32, 0.72, 0, 1])
  })
})
