// Third-Party Libs
import app from '../app.json'


describe('app config', () => {
  it('names the app LiquidAmp', () => {
    expect(app.expo.name).toBe('LiquidAmp')
  })

  it('puts the Android icon on the dark board', () => {
    const icon = app.expo.android.adaptiveIcon

    expect(icon.backgroundColor).toBe('#14151F')
    expect('backgroundImage' in icon).toBe(false)
  })
})
