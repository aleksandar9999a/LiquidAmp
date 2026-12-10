// DataSources
import { loadTheme } from '../features/theme/dataSources/themeDataSource/themeDataSource'

// Third-Party Libs
import { Stack } from 'expo-router'


// The saved mode has to be on the proxy before a screen reads it.
loadTheme()

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />
}
