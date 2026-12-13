// React
import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

// Modules
import { CircleButtonView, GlassPillView, LcdPanelView, PView, TitleBarView, TopBarView, useLocalization, useTheme } from '@/core'
import { useLibrary } from '@/library'

// UI
import { PlaylistSongRowView } from '../../components/PlaylistSongRowView/PlaylistSongRowView'

// Third-Party Libs
import { useLocalSearchParams, useRouter } from 'expo-router'
import { SymbolView } from 'expo-symbols'
import { SafeAreaView } from 'react-native-safe-area-context'

// Hooks
import { usePlaylists } from '../../hooks/usePlaylists/usePlaylists'


const circleIconSize = 20

export function PlaylistSongPickerScreen() {
  const theme = useTheme()
  const localization = useLocalization()
  const router = useRouter()
  const params = useLocalSearchParams<{ id: string }>()
  const library = useLibrary()
  const playlists = usePlaylists()
  const dict = localization.dict
  const playlistId = Array.isArray(params.id) ? params.id[0] : params.id
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  function handleBack() {
    router.back()
  }

  function handleToggle(index: number) {
    const song = library.songs[index]

    if (!song) {
      return
    }

    if (selectedIds.includes(song.id)) {
      setSelectedIds(selectedIds.filter((id) => id !== song.id))

      return
    }

    setSelectedIds([...selectedIds, song.id])
  }

  function handleDone() {
    if (playlistId) {
      playlists.addTracks(playlistId, selectedIds)
    }

    router.back()
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.color.board }]}>
      <SafeAreaView edges={['top']} style={styles.safe}>
        <View style={styles.header}>
          <TopBarView>
            <CircleButtonView
              accessibilityLabel={dict.back}
              icon={
                <SymbolView
                  name="chevron.left"
                  size={circleIconSize}
                  tintColor={theme.color.text}
                />
              }
              onPress={handleBack}
            />

            <TitleBarView label={dict.addSongs} />

            <GlassPillView label={dict.done} onPress={handleDone} />
          </TopBarView>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
        >
          {library.songs.length > 0
            ? (
              <LcdPanelView style={styles.list}>
                {library.songs.map((song, index) => {
                  const artist = song.artist ? song.artist : dict.unknownArtist

                  return (
                    <PlaylistSongRowView
                      artist={artist}
                      hasDivider={index > 0}
                      index={index}
                      key={song.id}
                      onPress={handleToggle}
                      selected={selectedIds.includes(song.id)}
                      title={song.title}
                    />
                  )
                })}
              </LcdPanelView>
            )
            : (
              <PView style={[styles.empty, { color: theme.color.textSecondary }]}>{dict.libraryEmpty}</PView>
            )
          }
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  empty: {
    paddingHorizontal: 12,
    textAlign: 'center',
  },
  header: {
    paddingBottom: 12,
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  list: {
    padding: 6,
  },
  safe: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  scroll: {
    paddingBottom: 32,
    paddingHorizontal: 16,
  },
})
