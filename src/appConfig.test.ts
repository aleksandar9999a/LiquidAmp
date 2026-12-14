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

  it('plays in the background without a microphone', () => {
    const audioPlugin = app.expo.plugins.find((plugin) => {
      return Array.isArray(plugin) && plugin[0] === 'react-native-audio-api'
    })

    expect(audioPlugin).toEqual([
      'react-native-audio-api',
      {
        iosBackgroundMode: true,
        androidForegroundService: true,
        androidFSTypes: ['mediaPlayback'],
        androidPermissions: [
          'android.permission.FOREGROUND_SERVICE',
          'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
          'android.permission.POST_NOTIFICATIONS',
        ],
      },
    ])

    const plugins = JSON.stringify(app.expo.plugins)

    expect(plugins.includes('RECORD_AUDIO')).toBe(false)
    expect(plugins.includes('MICROPHONE')).toBe(false)
    expect(plugins.includes('iosMicrophonePermission')).toBe(false)
    expect(plugins.includes('enableFFmpeg')).toBe(false)
  })

  it('shares the documents folder in Files', () => {
    const infoPlist = app.expo.ios.infoPlist

    expect(infoPlist.UIFileSharingEnabled).toBe(true)
    expect(infoPlist.LSSupportsOpeningDocumentsInPlace).toBe(true)
  })
})
