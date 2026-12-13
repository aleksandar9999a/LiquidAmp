// React
import { useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'

// Modules
import { GlassPillView, PrimaryButtonView, TitleBarView, useLocalization, useTheme } from '@/core'

// Third-Party Libs
import { useLocalSearchParams, useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'

// Hooks
import { usePlaylists } from '../../hooks/usePlaylists/usePlaylists'


export function PlaylistNameScreen() {
  const theme = useTheme()
  const localization = useLocalization()
  const router = useRouter()
  const params = useLocalSearchParams<{ id?: string }>()
  const playlists = usePlaylists()
  const dict = localization.dict
  const playlistId = Array.isArray(params.id) ? params.id[0] : params.id
  const existing = playlistId ? playlists.playlistById(playlistId) : undefined
  const [name, setName] = useState(existing?.name ?? '')

  function handleChangeName(value: string) {
    setName(value)
  }

  function handleCancel() {
    router.back()
  }

  function handleSave() {
    const trimmed = name.trim()
    const nextName = trimmed ? trimmed : dict.newPlaylist

    if (playlistId) {
      playlists.renamePlaylist(playlistId, nextName)
      router.back()

      return
    }

    const id = playlists.createPlaylist(nextName)

    router.replace(`/playlists/${id}`)
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.color.board }]}>
      <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
        <TitleBarView label={dict.playlistName} />

        <TextInput
          accessibilityLabel={dict.playlistName}
          autoCorrect={false}
          autoFocus
          onChangeText={handleChangeName}
          onSubmitEditing={handleSave}
          placeholder={dict.playlistName}
          placeholderTextColor={theme.color.textTertiary}
          returnKeyType="done"
          selectionColor={theme.color.amber}
          style={[styles.input, { color: theme.color.text, backgroundColor: theme.color.deckGraphite }]}
          value={name}
        />

        <View style={styles.actions}>
          <GlassPillView
            label={dict.cancel}
            onPress={handleCancel}
            size="large"
            style={styles.action}
          />

          <PrimaryButtonView
            label={dict.save}
            onPress={handleSave}
            size="large"
            style={styles.action}
          />
        </View>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  action: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  input: {
    borderRadius: 16,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  safe: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  screen: {
    flex: 1,
  },
})
