// React
import { ReactNode, useEffect, useState } from 'react'
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native'

// Modules
import { BottomScrimView, CircleButtonView, EntranceView, GlassPillView, GlassSurfaceView, H6View, LcdPanelView, PressableView, PView, SectionHeaderView, SegmentButtonView, SegmentIndicatorView, TitleBarView, TopBarView, WallName, WallView, coverSeedOf, pluralize, useLocalization, useTheme } from '@/core'
import { MiniPlayerView, formatTime, usePlayer } from '@/player'

// UI
import { AlbumTileView } from '../../components/AlbumTileView/AlbumTileView'
import { ArtistRowView } from '../../components/ArtistRowView/ArtistRowView'
import { CuePadView } from '../../components/CuePadView/CuePadView'
import { SongRowView } from '../../components/SongRowView/SongRowView'

// Types
import { BookmarkFilter } from '../../../domain/types/bookmarkFilter/bookmarkFilter'
import { LibrarySegment } from '../../../domain/types/librarySegment/librarySegment'

// Third-Party Libs
import { useIsFocused } from 'expo-router'
import { SymbolView } from 'expo-symbols'
import { SafeAreaView } from 'react-native-safe-area-context'

// Hooks
import { useLibrary } from '../../hooks/useLibrary/useLibrary'


const circleIconSize = 20
const numberDigits = 2
const maxStaggerIndex = 6
const segmentOrder = [LibrarySegment.Songs, LibrarySegment.Albums, LibrarySegment.Artists, LibrarySegment.Bookmarks]

const rowNumber = (index: number) => {
  return `${index + 1}`.padStart(numberDigits, '0')
}

export function LibraryScreen() {
  const theme = useTheme()
  const localization = useLocalization()
  const isFocused = useIsFocused()
  const library = useLibrary()
  const player = usePlayer()
  const [segment, setSegment] = useState(LibrarySegment.Songs)
  const [filter, setFilter] = useState(BookmarkFilter.All)
  const [isEditingMarks, setIsEditingMarks] = useState(false)
  const dict = localization.dict
  const addMusicHint = Platform.OS === 'android' ? dict.addMusicHintAndroid : dict.addMusicHintIos
  const songsTitle = library.isScanning ? dict.scanning : `${dict.songs} · ${library.songs.length}`
  const currentTrackId = player.track?.id ?? ''
  const pads = library.bookmarkPads(player.allBookmarks, library.songs, currentTrackId, filter)
  const allPadCount = library.bookmarkPads(player.allBookmarks, library.songs, currentTrackId, BookmarkFilter.All).length
  const livePadCount = library.bookmarkPads(player.allBookmarks, library.songs, currentTrackId, BookmarkFilter.NowPlaying).length

  function handleSongsSegment() {
    setSegment(LibrarySegment.Songs)
  }

  function handleAlbumsSegment() {
    setSegment(LibrarySegment.Albums)
  }

  function handleArtistsSegment() {
    setSegment(LibrarySegment.Artists)
  }

  function handleBookmarksSegment() {
    setSegment(LibrarySegment.Bookmarks)
  }

  function handleAllFilter() {
    setFilter(BookmarkFilter.All)
  }

  function handleNowPlayingFilter() {
    setFilter(BookmarkFilter.NowPlaying)
  }

  function handleRecentFilter() {
    setFilter(BookmarkFilter.Recent)
  }

  function handleAddFiles() {
    library.chooseFolder()
  }

  function handleSeeAlbums() {
    setSegment(LibrarySegment.Albums)
  }

  function handleToggleSongOrder() {
    library.toggleSongOrder()
  }

  function handleToggleMarks() {
    setIsEditingMarks((current) => !current)
  }

  useEffect(() => {
    if (!isFocused) {
      return
    }

    library.refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refresh is a new function every render, and depending on it would scan again on each pass.
  }, [isFocused])

  function handleSongPress(index: number) {
    player.playQueue(library.songs, index, dict.library)
  }

  function handleSongLongPress(index: number) {
    const song = library.songs[index]

    if (!song) {
      return
    }

    function handlePlayNext() {
      player.playNext(song)
    }

    function handleAddToQueue() {
      player.addToQueue(song)
    }

    const artist = song.artist ? song.artist : dict.unknownArtist

    Alert.alert(song.title, artist, [
      { text: dict.playNext, onPress: handlePlayNext },
      { text: dict.addToQueue, onPress: handleAddToQueue },
      { text: dict.cancel, style: 'cancel' },
    ])
  }

  function handleAlbumPress(title: string) {
    player.playQueue(library.songsOfAlbum(title), 0, title)
  }

  function handleArtistPress(name: string) {
    player.playQueue(library.songsOfArtist(name), 0, name)
  }

  function handlePadPress(index: number) {
    const pad = pads[index]

    if (!pad) {
      return
    }

    if (isEditingMarks) {
      player.removeBookmark(pad.bookmark.id)
      return
    }

    const songIndex = library.songs.findIndex((song) => song.id === pad.track.id)

    player.playQueue(library.songs, songIndex, dict.library, pad.bookmark.position)
  }

  function songsPanel() {
    return (
      <View>
        <EntranceView isShown={isFocused}>
          <SectionHeaderView
            link={dict.seeAll}
            onLinkPress={handleSeeAlbums}
            title={dict.recentlyAdded}
          />

          <ScrollView
            contentContainerStyle={styles.rail}
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {library.recentAlbums.map((album) => (
              <AlbumTileView
                key={album.id}
                artist={album.artist}
                onPress={handleAlbumPress}
                title={album.title}
                uri={album.artworkUri}
              />
            ))}
          </ScrollView>
        </EntranceView>

        <EntranceView index={1} isShown={isFocused}>
          <SectionHeaderView
            link={library.isNewest ? dict.newest : dict.aToZ}
            onLinkPress={handleToggleSongOrder}
            title={songsTitle}
          />

          <LcdPanelView style={styles.songList}>
            {library.songs.map((song, index) => (
              <SongRowView
                key={song.id}
                artist={song.artist ? song.artist : dict.unknownArtist}
                durationText={formatTime(song.duration)}
                hasDivider={index > 0}
                index={index}
                isCurrent={song.id === currentTrackId}
                number={rowNumber(index)}
                onLongPress={handleSongLongPress}
                onPress={handleSongPress}
                title={song.title}
              />
            ))}
          </LcdPanelView>

          {library.songs.length > 0
            ? null
            : (
              <View>
                <PView style={[styles.empty, { color: theme.color.textSecondary }]}>{dict.libraryEmpty}</PView>

                <PView style={[styles.empty, { color: theme.color.textSecondary }]}>{addMusicHint}</PView>
              </View>
            )
          }
        </EntranceView>
      </View>
    )
  }

  function albumsPanel() {
    if (library.albums.length === 0) {
      return (
        <PView style={[styles.empty, { color: theme.color.textSecondary }]}>{dict.noAlbums}</PView>
      )
    }

    return (
      <View style={styles.albumGrid}>
        {library.albums.map((album, index) => (
          <EntranceView
            key={album.id}
            index={Math.min(index, maxStaggerIndex)}
            isShown={isFocused}
            style={styles.albumCell}
          >
            <AlbumTileView
              artist={album.artist}
              onPress={handleAlbumPress}
              style={styles.fullWidth}
              title={album.title}
              uri={album.artworkUri}
            />
          </EntranceView>
        ))}
      </View>
    )
  }

  function artistsPanel() {
    if (library.artists.length === 0) {
      return (
        <PView style={[styles.empty, { color: theme.color.textSecondary }]}>{dict.noArtists}</PView>
      )
    }

    return (
      <EntranceView isShown={isFocused}>
        <GlassSurfaceView style={styles.artistList}>
          {library.artists.map((artist, index) => (
            <ArtistRowView
              key={artist.name}
              coverSeed={artist.coverSeed}
              hasDivider={index > 0}
              meta={`${pluralize(artist.albumCount, dict.albumOne, dict.albumMany)} · ${pluralize(artist.songCount, dict.songOne, dict.songMany)}`}
              name={artist.name}
              onPress={handleArtistPress}
              uri={artist.artworkUri}
            />
          ))}
        </GlassSurfaceView>
      </EntranceView>
    )
  }

  function bookmarksPanel() {
    return (
      <View>
        <ScrollView
          contentContainerStyle={styles.filters}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          <GlassPillView
            active={filter === BookmarkFilter.All}
            count={allPadCount}
            label={dict.all}
            onPress={handleAllFilter}
            size="filter"
          />

          <GlassPillView
            active={filter === BookmarkFilter.NowPlaying}
            count={livePadCount}
            label={dict.nowPlaying}
            onPress={handleNowPlayingFilter}
            size="filter"
          />

          <GlassPillView
            active={filter === BookmarkFilter.Recent}
            label={dict.recent}
            onPress={handleRecentFilter}
            size="filter"
          />

          <PressableView
            accessibilityLabel={isEditingMarks ? dict.done : dict.edit}
            onPress={handleToggleMarks}
            style={styles.edit}
          >
            <H6View style={{ color: theme.color.amber }}>{isEditingMarks ? dict.done : dict.edit}</H6View>
          </PressableView>
        </ScrollView>

        {pads.length === 0
          ? (
            <PView style={[styles.empty, { color: theme.color.textSecondary }]}>{dict.noBookmarks}</PView>
          )
          : (
            <View style={styles.pads}>
              {pads.map((pad, index) => (
                <EntranceView
                  key={pad.bookmark.id}
                  index={Math.min(index, maxStaggerIndex)}
                  isShown={isFocused}
                  style={styles.padCell}
                >
                  <CuePadView
                    index={index}
                    isEditing={isEditingMarks}
                    isLive={pad.isLive}
                    jumpLabel={isEditingMarks ? dict.remove : dict.jump}
                    name={`${dict.mark} ${pad.bookmark.number}`}
                    onPress={handlePadPress}
                    progress={pad.track.duration > 0 ? pad.bookmark.position / pad.track.duration : 0}
                    seed={coverSeedOf(pad.track)}
                    subtitle={`${pad.track.title} · ${pad.track.artist ? pad.track.artist : dict.unknownArtist}`}
                    uri={pad.track.artworkUri}
                    timeText={formatTime(pad.bookmark.position)}
                  />
                </EntranceView>
              ))}
            </View>
          )
        }
      </View>
    )
  }

  const panelBySegment: Record<LibrarySegment, () => ReactNode> = {
    [LibrarySegment.Songs]: songsPanel,
    [LibrarySegment.Albums]: albumsPanel,
    [LibrarySegment.Artists]: artistsPanel,
    [LibrarySegment.Bookmarks]: bookmarksPanel,
  }

  return (
    <View style={styles.screen}>
      <WallView name={segment === LibrarySegment.Bookmarks ? WallName.Bookmarks : WallName.Library} />

      <SafeAreaView edges={['top']} style={styles.safe}>
        <View style={styles.area}>
          <View style={styles.header}>
            <TopBarView>
              <TitleBarView label={dict.mediaLibrary} />

              <CircleButtonView
                accessibilityLabel={dict.addFiles}
                icon={
                  <SymbolView
                    name="folder.badge.plus"
                    size={circleIconSize}
                    tintColor={theme.color.text}
                  />
                }
                onPress={handleAddFiles}
              />
            </TopBarView>

            <GlassSurfaceView interactive style={styles.segments}>
              <SegmentIndicatorView count={segmentOrder.length} index={segmentOrder.indexOf(segment)} />

              <SegmentButtonView
                active={segment === LibrarySegment.Songs}
                label={dict.songs}
                onPress={handleSongsSegment}
                style={styles.segment}
              />

              <SegmentButtonView
                active={segment === LibrarySegment.Albums}
                label={dict.albums}
                onPress={handleAlbumsSegment}
                style={styles.segment}
              />

              <SegmentButtonView
                active={segment === LibrarySegment.Artists}
                label={dict.artists}
                onPress={handleArtistsSegment}
                style={styles.segment}
              />

              <SegmentButtonView
                active={segment === LibrarySegment.Bookmarks}
                label={dict.bookmarks}
                onPress={handleBookmarksSegment}
                style={styles.segment}
              />
            </GlassSurfaceView>
          </View>

          <ScrollView
            contentContainerStyle={styles.scroll}
            contentInsetAdjustmentBehavior="automatic"
            showsVerticalScrollIndicator={false}
          >
            {panelBySegment[segment]()}
          </ScrollView>
        </View>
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
  albumCell: {
    marginBottom: 16,
    width: '48%',
  },
  albumGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  area: {
    flex: 1,
  },
  artistList: {
    borderRadius: 24,
    padding: 6,
  },
  dock: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  edit: {
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  empty: {
    marginTop: 24,
    paddingHorizontal: 12,
    textAlign: 'center',
  },
  filters: {
    alignItems: 'center',
    gap: 8,
    paddingBottom: 12,
  },
  fullWidth: {
    width: '100%',
  },
  header: {
    gap: 12,
    paddingBottom: 12,
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  miniPlayer: {
    marginBottom: 12,
    marginHorizontal: 16,
  },
  padCell: {
    marginBottom: 10,
    width: '48.5%',
  },
  pads: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  rail: {
    gap: 12,
    paddingBottom: 18,
    paddingHorizontal: 4,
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
  segment: {
    flex: 1,
  },
  segments: {
    borderRadius: 18,
    flexDirection: 'row',
    marginHorizontal: 4,
    padding: 3,
  },
  songList: {
    padding: 6,
  },
})
