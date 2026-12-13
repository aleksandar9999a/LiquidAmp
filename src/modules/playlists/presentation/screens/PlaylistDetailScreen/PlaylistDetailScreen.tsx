// React
import { useState } from 'react'
import { Alert, ScrollView, StyleSheet, View } from 'react-native'

// Modules
import { ArtworkWallView, BottomScrimView, CircleButtonView, EntranceView, GlassPillView, H1View, LcdPanelView, LcdTextView, PrimaryButtonView, SmallView, TitleBarView, TopBarView, pluralize, primaryLabelColor, useLocalization, useTheme } from '@/core'
import { MiniPlayerView, PlaybackState, QueueRowView, formatTime, usePlayer } from '@/player'

// UI
import { MosaicView } from '../../components/MosaicView/MosaicView'
import { PlaylistEditRowView } from '../../components/PlaylistEditRowView/PlaylistEditRowView'

// Third-Party Libs
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router'
import { SymbolView } from 'expo-symbols'
import { SafeAreaView } from 'react-native-safe-area-context'

// Hooks
import { usePlaylists } from '../../hooks/usePlaylists/usePlaylists'


const circleIconSize = 20
const primaryIconSize = 15
const numberDigits = 2

const rowNumber = (index: number) => {
  return `${index + 1}`.padStart(numberDigits, '0')
}

export function PlaylistDetailScreen() {
  const theme = useTheme()
  const localization = useLocalization()
  const router = useRouter()
  const isFocused = useIsFocused()
  const params = useLocalSearchParams<{ id: string }>()
  const player = usePlayer()
  const playlists = usePlaylists()
  const [isEditing, setIsEditing] = useState(false)
  const dict = localization.dict
  const playlist = playlists.playlistById(params.id)
  const isLive = playlist ? player.queueSourceId === playlist.id : false
  const isPlaying = player.playbackState === PlaybackState.Playing
  const isLivePlaying = isLive && isPlaying
  const covers = playlist ? playlists.mosaicSeeds(playlist) : []
  const wallSeed = covers[0]?.seed ?? params.id

  function handleBack() {
    router.back()
  }

  function handlePlay() {
    if (!playlist) {
      return
    }

    if (isLivePlaying) {
      player.pause()

      return
    }

    if (isLive) {
      player.play()

      return
    }

    player.playQueue(playlist.tracks, 0, playlist.name, 0, playlist.id)
  }

  function handleShuffle() {
    if (!playlist) {
      return
    }

    player.playShuffled(playlist.tracks, playlist.name, playlist.id)
  }

  function handleRowPress(index: number) {
    if (!playlist) {
      return
    }

    player.playQueue(playlist.tracks, index, playlist.name, 0, playlist.id)
  }

  function handleRename() {
    if (!playlist) {
      return
    }

    router.push({ pathname: '/playlists/name', params: { id: playlist.id } })
  }

  function handleDelete() {
    if (!playlist) {
      return
    }

    playlists.deletePlaylist(playlist.id)
    router.back()
  }

  function handleConfirmDelete() {
    Alert.alert(dict.deletePlaylistTitle, dict.deletePlaylistMessage, [
      { text: dict.delete, style: 'destructive', onPress: handleDelete },
      { text: dict.cancel, style: 'cancel' },
    ])
  }

  function handleMore() {
    if (!playlist) {
      return
    }

    Alert.alert(playlist.name, undefined, [
      { text: dict.rename, onPress: handleRename },
      { text: dict.delete, style: 'destructive', onPress: handleConfirmDelete },
      { text: dict.cancel, style: 'cancel' },
    ])
  }

  function handleAddSongs() {
    if (!playlist) {
      return
    }

    router.push({ pathname: '/playlists/add', params: { id: playlist.id } })
  }

  function handleToggleEdit() {
    setIsEditing(!isEditing)
  }

  function handleMoveUp(index: number) {
    if (!playlist) {
      return
    }

    playlists.moveTrack(playlist.id, index, index - 1)
  }

  function handleMoveDown(index: number) {
    if (!playlist) {
      return
    }

    playlists.moveTrack(playlist.id, index, index + 1)
  }

  function handleRemoveAt(index: number) {
    if (!playlist) {
      return
    }

    playlists.removeTrackAt(playlist.id, index)
  }

  return (
    <View style={styles.screen}>
      <ArtworkWallView seed={wallSeed} uri={covers[0]?.uri} />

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

            <TitleBarView label={dict.playlist} />

            <CircleButtonView
              accessibilityLabel={dict.more}
              icon={
                <SymbolView
                  name="ellipsis"
                  size={circleIconSize}
                  tintColor={theme.color.text}
                />
              }
              onPress={handleMore}
            />
          </TopBarView>
        </View>

        {playlist
          ? (
            <ScrollView
              contentContainerStyle={styles.scroll}
              contentInsetAdjustmentBehavior="automatic"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.head}>
                <View style={styles.mosaicShadow}>
                  <MosaicView
                    covers={covers}
                    style={styles.mosaic}
                  />
                </View>

                <H1View style={styles.name}>{playlist.name}</H1View>

                <SmallView style={[styles.meta, { color: theme.color.textSecondary }]}>
                  {`${pluralize(playlist.tracks.length, dict.songOne, dict.songMany)} · `}

                  <LcdTextView>{formatTime(playlists.playlistLength(playlist))}</LcdTextView>
                </SmallView>

                <View style={styles.actionStack}>
                  <View style={styles.actions}>
                    <PrimaryButtonView
                      icon={
                        <SymbolView
                          name={isLivePlaying ? 'pause.fill' : 'play.fill'}
                          size={primaryIconSize}
                          tintColor={primaryLabelColor}
                        />
                      }
                      label={isLivePlaying ? dict.pause : dict.play}
                      onPress={handlePlay}
                      size="large"
                      style={styles.action}
                    />

                    <GlassPillView
                      icon={
                        <SymbolView
                          name="shuffle"
                          size={primaryIconSize}
                          tintColor={theme.color.text}
                        />
                      }
                      label={dict.shuffle}
                      onPress={handleShuffle}
                      size="large"
                      style={styles.action}
                    />
                  </View>

                  <View style={styles.actions}>
                    <GlassPillView
                      icon={
                        <SymbolView
                          name="plus"
                          size={primaryIconSize}
                          tintColor={theme.color.text}
                        />
                      }
                      label={dict.addSongs}
                      onPress={handleAddSongs}
                      size="large"
                      style={styles.action}
                    />

                    <GlassPillView
                      icon={
                        <SymbolView
                          name={isEditing ? 'checkmark' : 'pencil'}
                          size={primaryIconSize}
                          tintColor={theme.color.text}
                        />
                      }
                      label={isEditing ? dict.done : dict.edit}
                      onPress={handleToggleEdit}
                      size="large"
                      style={styles.action}
                    />
                  </View>
                </View>
              </View>

              <EntranceView index={1} isShown={isFocused}>
                <LcdPanelView style={styles.list}>
                  {playlist.tracks.map((track, index) => {
                    const artist = track.artist ? track.artist : dict.unknownArtist
                    const row = {
                      key: `${track.id}-${index}`,
                      number: rowNumber(index),
                      title: track.title,
                      artist,
                      durationText: formatTime(track.duration),
                      isCurrent: isLive && track.id === player.track?.id,
                    }

                    return isEditing
                      ? (
                        <PlaylistEditRowView
                          artist={artist}
                          hasDivider={index > 0}
                          index={index}
                          isFirst={index === 0}
                          isLast={index === playlist.tracks.length - 1}
                          key={row.key}
                          moveDownLabel={dict.moveDown}
                          moveUpLabel={dict.moveUp}
                          onMoveDown={handleMoveDown}
                          onMoveUp={handleMoveUp}
                          onRemove={handleRemoveAt}
                          removeLabel={dict.remove}
                          title={track.title}
                        />
                      )
                      : (
                        <QueueRowView
                          hasDivider={index > 0}
                          index={index}
                          key={row.key}
                          onPress={handleRowPress}
                          row={row}
                        />
                      )
                  })}
                </LcdPanelView>
              </EntranceView>
            </ScrollView>
          )
          : null
        }
      </SafeAreaView>

      <BottomScrimView />

      <SafeAreaView edges={['bottom']} pointerEvents="box-none" style={styles.dock}>
        <MiniPlayerView
          nextLabel={dict.next}
          openLabel={dict.openPlayer}
          pauseLabel={dict.pause}
          playLabel={dict.play}
          style={styles.miniPlayer}
          unknownArtistLabel={dict.unknownArtist}
        />
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  action: {
    flex: 1,
  },
  actionStack: {
    gap: 10,
    marginTop: 14,
    paddingHorizontal: 22,
    width: '100%',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  dock: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  head: {
    alignItems: 'center',
    paddingBottom: 16,
    paddingTop: 6,
  },
  header: {
    paddingBottom: 12,
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  list: {
    padding: 6,
  },
  meta: {
    marginTop: 3,
  },
  miniPlayer: {
    marginBottom: 12,
    marginHorizontal: 16,
  },
  mosaic: {
    borderRadius: 24,
    height: 176,
    width: 176,
  },
  mosaicShadow: {
    shadowColor: '#000000',
    shadowOffset: {
      height: 20,
      width: 0,
    },
    shadowOpacity: 0.45,
    shadowRadius: 20,
  },
  name: {
    marginTop: 14,
  },
  safe: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  scroll: {
    paddingBottom: 84,
    paddingHorizontal: 16,
  },
})
