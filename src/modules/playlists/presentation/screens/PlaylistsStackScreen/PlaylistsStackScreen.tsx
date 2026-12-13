// Third-Party Libs
import { Stack } from 'expo-router'


export function PlaylistsStackScreen() {
  return (
    <Stack screenOptions={{ animation: 'slide_from_right', headerShown: false }}>
      <Stack.Screen name="name" options={{ presentation: 'formSheet' }} />
    </Stack>
  )
}
