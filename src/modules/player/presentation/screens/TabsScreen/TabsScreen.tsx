// Modules
import { useLocalization, useTheme } from '@/core'

// Third-Party Libs
import { NativeTabs } from 'expo-router/native-tabs'


export function TabsScreen() {
  const theme = useTheme()
  const localization = useLocalization()

  return (
    <NativeTabs
      iconColor={{ default: theme.color.textSecondary, selected: theme.color.amber }}
      labelStyle={{ default: { color: theme.color.textSecondary }, selected: { color: theme.color.amber } }}
      tintColor={theme.color.amber}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon md="bolt" sf="bolt.fill" />

        <NativeTabs.Trigger.Label>{localization.dict.player}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="library">
        <NativeTabs.Trigger.Icon md="music_note" sf="music.note" />

        <NativeTabs.Trigger.Label>{localization.dict.library}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="playlists">
        <NativeTabs.Trigger.Icon md="queue_music" sf="music.note.list" />

        <NativeTabs.Trigger.Label>{localization.dict.playlists}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="search" role="search">
        <NativeTabs.Trigger.Icon md="search" sf="magnifyingglass" />

        <NativeTabs.Trigger.Label>{localization.dict.search}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  )
}
