// Modules
import { loadLocalization, loadTheme, useTheme } from '@/core'
import { loadLibrary, refreshLibrary } from '@/library'
import { loadBookmarks, loadSession, PlayerEngineView } from '@/player'
import { loadPlaylists } from '@/playlists'

// Third-Party Libs
import { DarkTheme, Stack, ThemeProvider } from 'expo-router'
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context'


// Saved preferences have to be on the proxies before a screen reads them.
loadTheme()
loadLocalization()
loadBookmarks()
loadSession().catch(() => {
  return undefined
})
loadLibrary()
loadPlaylists()
refreshLibrary().catch(() => {
  return undefined
})

export default function RootLayout() {
  const theme = useTheme()
  // The stack defaults to a light gray fill, which shows as a frame while a screen zooms.
  const navigationTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: theme.color.board,
    },
  }

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <PlayerEngineView />

      <ThemeProvider value={navigationTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />

          <Stack.Screen name="gallery" options={{ presentation: 'modal' }} />

          <Stack.Screen name="cover" options={{ presentation: 'fullScreenModal' }} />
        </Stack>
      </ThemeProvider>
    </SafeAreaProvider>
  )
}
