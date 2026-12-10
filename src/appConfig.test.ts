// Third-Party Libs
import app from '../app.json'


describe('app config', () => {
  it('names the app LiquidAmp', () => {
    expect(app.expo.name).toBe('LiquidAmp')
  })
})
