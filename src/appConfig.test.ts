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

  it('plays in the background without the microphone', () => {
    const audioPlugin = app.expo.plugins.find((plugin) => {
      return Array.isArray(plugin) && plugin[0] === 'expo-audio'
    })

    expect(audioPlugin).toEqual([
      'expo-audio',
      {
        enableBackgroundPlayback: true,
        microphonePermission: false,
        recordAudioAndroid: false,
      },
    ])
  })

  it('shares the documents folder in Files', () => {
    const infoPlist = app.expo.ios.infoPlist

    expect(infoPlist.UIFileSharingEnabled).toBe(true)
    expect(infoPlist.LSSupportsOpeningDocumentsInPlace).toBe(true)
  })
})
