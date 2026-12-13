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

  it('shares the documents folder in Files', () => {
    const infoPlist = app.expo.ios.infoPlist

    expect(infoPlist.UIFileSharingEnabled).toBe(true)
    expect(infoPlist.LSSupportsOpeningDocumentsInPlace).toBe(true)
  })
})
