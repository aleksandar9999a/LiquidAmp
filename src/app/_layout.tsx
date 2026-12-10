// DataSources
import { loadLocalization } from '../features/localization/dataSources/localizationDataSource/localizationDataSource'
import { loadTheme } from '../features/theme/dataSources/themeDataSource/themeDataSource'

// Third-Party Libs
import { Stack } from 'expo-router'


// Saved preferences have to be on the proxies before a screen reads them.
loadTheme()
loadLocalization()

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />
}
