// DataSources
import { loadLocalization, loadTheme } from '@/core'
import { loadBookmarks } from '@/player'

// Third-Party Libs
import { Stack } from 'expo-router'


// Saved preferences have to be on the proxies before a screen reads them.
loadTheme()
loadLocalization()
loadBookmarks()

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />

      <Stack.Screen name="gallery" options={{ presentation: 'modal' }} />
    </Stack>
  )
}
