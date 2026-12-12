// React
import { ScrollView, StyleSheet, View } from 'react-native'

// UI
import { BottomScrimView, CircleButtonView, SectionHeaderView, TitleBarView, TopBarView, WallName, WallView, pluralize, useLocalization, useTheme } from '@/core'
import { MiniPlayerView, PlaybackState, formatTime, padTime, usePlayer, useSpectrum } from '@/player'
import { MixtapeTileView } from '../../components/MixtapeTileView/MixtapeTileView'
import { NewPlaylistTileView } from '../../components/NewPlaylistTileView/NewPlaylistTileView'
import { PlaylistHeroView } from '../../components/PlaylistHeroView/PlaylistHeroView'

// Services
import { mosaicSeeds, playlistLength, playlistProgress } from '../../../domain/services/playlistsService/playlistsService'

// Third-Party Libs
import { useRouter } from 'expo-router'
import { SymbolView } from 'expo-symbols'
import { SafeAreaView } from 'react-native-safe-area-context'

// Hooks
import { usePlaylists } from '../../hooks/usePlaylists/usePlaylists'


const circleIconSize = 20
const heroBarCount = 8
const counterDigits = 2

const counter = (value: number) => {
  return `${value}`.padStart(counterDigits, '0')
}

export function PlaylistsScreen() {
  const theme = useTheme()
  const localization = useLocalization()
  const router = useRouter()
  const player = usePlayer()
  const playlists = usePlaylists()
  const isPlaying = player.playbackState === PlaybackState.Playing
  const spectrum = useSpectrum(heroBarCount, isPlaying)
  const dict = localization.dict
  const livePlaylist = playlists.playlistById(player.queueSourceId)
  const progress = livePlaylist === undefined ? undefined : playlistProgress(livePlaylist, player.track.id, player.position)

  function handleTilePress(id: string) {
    router.push(`/playlists/${id}`)
  }

  function handleHeroToggle() {
    if (isPlaying) {
      player.pause()

      return
    }

    player.play()
  }

  function handleHeroShuffle() {
    if (livePlaylist === undefined) {
      return
    }

    player.playShuffled(livePlaylist.tracks, livePlaylist.name, livePlaylist.id)
  }

  return (
    <View style={styles.screen}>
      <WallView name={WallName.Playlists} />

      <SafeAreaView edges={['top']} style={styles.safe}>
        <View style={styles.header}>
          <TopBarView>
            <TitleBarView label={dict.playlists} />

            <CircleButtonView
              accessibilityLabel={dict.newPlaylist}
              icon={
                <SymbolView
                  name="plus"
                  size={circleIconSize}
                  tintColor={theme.color.text}
                />
              }
            />
          </TopBarView>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
        >
          {livePlaylist === undefined || progress === undefined
            ? null
            : (
              <PlaylistHeroView
                counterText={`${counter(progress.trackNumber)}/${counter(progress.trackCount)}`}
                eyebrow={dict.nowPlaying}
                isPlaying={isPlaying}
                levels={spectrum.levels}
                meta={`${pluralize(livePlaylist.tracks.length, dict.songOne, dict.songMany)} · ${formatTime(playlistLength(livePlaylist))}`}
                name={livePlaylist.name}
                onShuffle={handleHeroShuffle}
                onToggle={handleHeroToggle}
                pauseLabel={dict.pause}
                peaks={spectrum.peaks}
                playLabel={dict.play}
                progress={progress.total > 0 ? progress.elapsed / progress.total : 0}
                seeds={mosaicSeeds(livePlaylist)}
                shuffleLabel={dict.shuffle}
                timeText={`${padTime(progress.elapsed)}/${padTime(progress.total)}`}
              />
            )
          }

          <SectionHeaderView link={dict.sort} title={`${dict.allPlaylists} · ${playlists.playlists.length}`} />

          <View style={styles.tiles}>
            {playlists.playlists.map((playlist) => (
              <MixtapeTileView
                key={playlist.id}
                id={playlist.id}
                meta={pluralize(playlist.tracks.length, dict.songOne, dict.songMany)}
                name={playlist.name}
                onPress={handleTilePress}
                seeds={mosaicSeeds(playlist)}
                style={styles.tileCell}
                timeText={formatTime(playlistLength(playlist))}
              />
            ))}

            <NewPlaylistTileView
              style={styles.tileCell}
              subtitle={dict.newPlaylistHint}
              title={dict.newPlaylist}
            />
          </View>
        </ScrollView>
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
  dock: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  header: {
    paddingBottom: 12,
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  miniPlayer: {
    marginBottom: 12,
    marginHorizontal: 16,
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
  tileCell: {
    marginBottom: 10,
    width: '48.5%',
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
})
