// React
import { ScrollView, StyleSheet, View } from 'react-native'

// Modules
import { BottomScrimView, CircleButtonView, EntranceView, PView, SectionHeaderView, TitleBarView, TopBarView, WallName, WallView, pluralize, useLocalization, useTheme, SymbolIconView } from '@/core'
import { MiniPlayerView, PlaybackState, formatTime, usePlayer } from '@/player'

// UI
import { MixtapeTileView } from '../../components/MixtapeTileView/MixtapeTileView'
import { NewPlaylistTileView } from '../../components/NewPlaylistTileView/NewPlaylistTileView'
import { PlaylistHeroView } from '../../components/PlaylistHeroView/PlaylistHeroView'

// Types
import { PlaylistSort } from '../../../domain/types/playlistSort/playlistSort'

// Third-Party Libs
import { useIsFocused, useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'

// Hooks
import { usePlaylists } from '../../hooks/usePlaylists/usePlaylists'


const circleIconSize = 20

export function PlaylistsScreen() {
  const theme = useTheme()
  const localization = useLocalization()
  const router = useRouter()
  const isFocused = useIsFocused()
  const player = usePlayer()
  const playlists = usePlaylists()
  const isPlaying = player.playbackState === PlaybackState.Playing
  const dict = localization.dict
  const livePlaylist = playlists.playlistById(player.queueSourceId)
  const currentTrack = player.track

  function progressAt(position: number) {
    if (!livePlaylist || !currentTrack) {
      return
    }

    return playlists.playlistProgress(livePlaylist, currentTrack.id, position)
  }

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
                <SymbolIconView name="plus" size={circleIconSize} tintColor={theme.color.text} />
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
          {livePlaylist && currentTrack ? (
            <EntranceView isShown={isFocused}>
              <PlaylistHeroView
                covers={playlists.mosaicSeeds(livePlaylist)}
                eyebrow={dict.nowPlaying}
                isFocused={isFocused}
                isPlaying={isPlaying}
                meta={`${pluralize(livePlaylist.tracks.length, dict.songOne, dict.songMany)} · ${formatTime(playlists.playlistLength(livePlaylist))}`}
                name={livePlaylist.name}
                onShuffle={handleHeroShuffle}
                onToggle={handleHeroToggle}
                pauseLabel={dict.pause}
                playLabel={dict.play}
                progressAt={progressAt}
                shuffleLabel={dict.shuffle}
              />
            </EntranceView>
          ) : null}

          <EntranceView isShown={isFocused}>
            <SectionHeaderView
              link={playlists.sort === PlaylistSort.Name ? dict.sortName : dict.sortRecent}
              onLinkPress={handleSort}
              title={`${dict.allPlaylists} · ${playlists.playlists.length}`}
            />
          </EntranceView>

          {playlists.playlists.length > 0 ? null : (
            <PView style={[styles.empty, { color: theme.color.textSecondary }]}>
              {dict.playlistsEmpty}
            </PView>
          )}

          <View style={styles.tiles}>
            {playlists.playlists.map((playlist, index) => (
              <EntranceView key={playlist.id} isShown={isFocused} style={styles.tileCell}>
                <MixtapeTileView
                  href={`/playlists/${playlist.id}`}
                  meta={pluralize(playlist.tracks.length, dict.songOne, dict.songMany)}
                  name={playlist.name}
                  covers={playlists.mosaicSeeds(playlist)}
                  timeText={formatTime(playlists.playlistLength(playlist))}
                />
              </EntranceView>
            ))}

            <EntranceView isShown={isFocused} style={styles.tileCell}>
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
