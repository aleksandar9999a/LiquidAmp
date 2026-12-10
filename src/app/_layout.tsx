import { Stack } from 'expo-router'

import { loadTheme } from '../features/theme/dataSources/themeDataSource/themeDataSource'


// The saved mode has to be on the proxy before a screen reads it.
loadTheme()

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />
}
