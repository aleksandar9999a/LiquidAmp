// React
import { ScrollView, StyleSheet, View } from 'react-native'

// UI
import { ArtworkWallView, BottomScrimView, CircleButtonView, GlassPillView, GlassSurfaceView, H1View, LcdTextView, PrimaryButtonView, SmallView, TitleBarView, TopBarView, pluralize, primaryLabelColor, useLocalization, useTheme } from '@/core'
import { MiniPlayerView, PlaybackState, formatTime, usePlayer, useSpectrum } from '@/player'
import { MosaicView } from '../../components/MosaicView/MosaicView'
import { PlaylistTrackRowView } from '../../components/PlaylistTrackRowView/PlaylistTrackRowView'

// Services
import { mosaicSeeds, playlistLength } from '../../../domain/services/playlistsService/playlistsService'

// Third-Party Libs
import { useLocalSearchParams, useRouter } from 'expo-router'
import { SymbolView } from 'expo-symbols'
import { SafeAreaView } from 'react-native-safe-area-context'

// Hooks
import { usePlaylists } from '../../hooks/usePlaylists/usePlaylists'


const circleIconSize = 20
const primaryIconSize = 15
const rowBarCount = 4

export function PlaylistDetailScreen() {
  const theme = useTheme()
  const localization = useLocalization()
  const router = useRouter()
  const params = useLocalSearchParams<{ id: string }>()
  const player = usePlayer()
  const playlists = usePlaylists()
  const dict = localization.dict
  const playlist = playlists.playlistById(params.id)
  const isLive = playlist !== undefined && player.queueSourceId === playlist.id
  const isPlaying = player.playbackState === PlaybackState.Playing
  const isLivePlaying = isLive && isPlaying
  const spectrum = useSpectrum(rowBarCount, isLivePlaying)
  const seeds = playlist === undefined ? [] : mosaicSeeds(playlist)

  function handleBack() {
    router.back()
  }

  function handlePlay() {
    if (playlist === undefined) {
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
    if (playlist === undefined) {
      return
    }

    player.playShuffled(playlist.tracks, playlist.name, playlist.id)
  }

  function handleRowPress(index: number) {
    if (playlist === undefined) {
      return
    }

    player.playQueue(playlist.tracks, index, playlist.name, 0, playlist.id)
  }

  return (
    <View style={styles.screen}>
      <ArtworkWallView seed={seeds[0] ?? params.id} />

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
            />
          </TopBarView>
        </View>

        {playlist === undefined
          ? null
          : (
            <ScrollView
              contentContainerStyle={styles.scroll}
              contentInsetAdjustmentBehavior="automatic"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.head}>
                <View style={styles.mosaicShadow}>
                  <MosaicView seeds={seeds} style={styles.mosaic} />
                </View>

                <H1View style={styles.name}>{playlist.name}</H1View>

                <SmallView style={[styles.meta, { color: theme.color.textSecondary }]}>
                  {`${pluralize(playlist.tracks.length, dict.songOne, dict.songMany)} · `}

                  <LcdTextView style={styles.metaTime}>{formatTime(playlistLength(playlist))}</LcdTextView>
                </SmallView>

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
              </View>

              <GlassSurfaceView style={styles.list}>
                {playlist.tracks.map((track, index) => (
                  <PlaylistTrackRowView
                    key={`${track.id}-${index}`}
                    artist={track.artist}
                    durationText={formatTime(track.duration)}
                    hasDivider={index > 0}
                    index={index}
                    isCurrent={isLive && track.id === player.track.id}
                    levels={spectrum.levels}
                    onPress={handleRowPress}
                    peaks={spectrum.peaks}
                    seed={track.album ?? track.id}
                    title={track.title}
                  />
                ))}
              </GlassSurfaceView>
            </ScrollView>
          )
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
        />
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
    marginTop: 14,
    paddingHorizontal: 22,
    width: '100%',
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
    borderRadius: 24,
    padding: 6,
  },
  meta: {
    fontSize: 13,
    marginTop: 3,
  },
  metaTime: {
    fontSize: 12,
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
