// React
import { ScrollView, StyleSheet, View } from 'react-native'

// Modules
import { BottomScrimView, CircleButtonView, EntranceView, PView, SectionHeaderView, TitleBarView, TopBarView, WallName, WallView, pluralize, useLocalization, useTheme } from '@/core'
import { MiniPlayerView, PlaybackState, formatTime, padTime, usePlayer, useSpectrum } from '@/player'

// UI
import { MixtapeTileView } from '../../components/MixtapeTileView/MixtapeTileView'
import { NewPlaylistTileView } from '../../components/NewPlaylistTileView/NewPlaylistTileView'
import { PlaylistHeroView } from '../../components/PlaylistHeroView/PlaylistHeroView'

// Types
import { PlaylistSort } from '../../../domain/types/playlistSort/playlistSort'

// Third-Party Libs
import { useIsFocused, useRouter } from 'expo-router'
import { SymbolView } from 'expo-symbols'
import { SafeAreaView } from 'react-native-safe-area-context'

// Hooks
import { usePlaylists } from '../../hooks/usePlaylists/usePlaylists'


const circleIconSize = 20
const heroBarCount = 8
const counterDigits = 2
const maxStaggerIndex = 6

const counter = (value: number) => {
  return `${value}`.padStart(counterDigits, '0')
}

export function PlaylistsScreen() {
  const theme = useTheme()
  const localization = useLocalization()
  const router = useRouter()
  const isFocused = useIsFocused()
  const player = usePlayer()
  const playlists = usePlaylists()
  const isPlaying = player.playbackState === PlaybackState.Playing
  const spectrum = useSpectrum(heroBarCount, isPlaying)
  const dict = localization.dict
  const livePlaylist = playlists.playlistById(player.queueSourceId)
  const currentTrack = player.track
  const progress = livePlaylist && currentTrack ? playlists.playlistProgress(livePlaylist, currentTrack.id, player.position) : undefined

  function handleHeroToggle() {
    if (isPlaying) {
      player.pause()

      return
    }

    player.play()
  }

  function handleHeroShuffle() {
    if (!livePlaylist) {
      return
    }

    player.playShuffled(livePlaylist.tracks, livePlaylist.name, livePlaylist.id)
  }

  function handleNewPlaylist() {
    router.push('/playlists/name')
  }

  function handleSort() {
    playlists.toggleSort()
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
              onPress={handleNewPlaylist}
            />
          </TopBarView>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
        >
          {!livePlaylist || !progress
            ? null
            : (
              <EntranceView isShown={isFocused}>
                <PlaylistHeroView
                  counterText={`${counter(progress.trackNumber)}/${counter(progress.trackCount)}`}
                  eyebrow={dict.nowPlaying}
                  isPlaying={isPlaying}
                  levels={spectrum.levels}
                  meta={`${pluralize(livePlaylist.tracks.length, dict.songOne, dict.songMany)} · ${formatTime(playlists.playlistLength(livePlaylist))}`}
                  name={livePlaylist.name}
                  onShuffle={handleHeroShuffle}
                  onToggle={handleHeroToggle}
                  pauseLabel={dict.pause}
                  peaks={spectrum.peaks}
                  playLabel={dict.play}
                  progress={progress.total > 0 ? progress.elapsed / progress.total : 0}
                  covers={playlists.mosaicSeeds(livePlaylist)}
                  shuffleLabel={dict.shuffle}
                  timeText={`${padTime(progress.elapsed)}/${padTime(progress.total)}`}
                />
              </EntranceView>
            )
          }

          <EntranceView index={1} isShown={isFocused}>
            <SectionHeaderView
              link={playlists.sort === PlaylistSort.Name ? dict.sortName : dict.sortRecent}
              onLinkPress={handleSort}
              title={`${dict.allPlaylists} · ${playlists.playlists.length}`}
            />
          </EntranceView>

          {playlists.playlists.length > 0
            ? null
            : (
              <PView style={[styles.empty, { color: theme.color.textSecondary }]}>{dict.playlistsEmpty}</PView>
            )
          }

          <View style={styles.tiles}>
            {playlists.playlists.map((playlist, index) => (
              <EntranceView
                key={playlist.id}
                index={Math.min(index + 2, maxStaggerIndex)}
                isShown={isFocused}
                style={styles.tileCell}
              >
                <MixtapeTileView
                  href={`/playlists/${playlist.id}`}
                  meta={pluralize(playlist.tracks.length, dict.songOne, dict.songMany)}
                  name={playlist.name}
                  covers={playlists.mosaicSeeds(playlist)}
                  timeText={formatTime(playlists.playlistLength(playlist))}
                />
              </EntranceView>
            ))}

            <EntranceView
              index={Math.min(playlists.playlists.length + 2, maxStaggerIndex)}
              isShown={isFocused}
              style={styles.tileCell}
            >
              <NewPlaylistTileView
                onPress={handleNewPlaylist}
                subtitle={dict.newPlaylistHint}
                title={dict.newPlaylist}
              />
            </EntranceView>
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
          unknownArtistLabel={dict.unknownArtist}
        />
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  empty: {
    marginBottom: 16,
    paddingHorizontal: 12,
    textAlign: 'center',
  },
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
