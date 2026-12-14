// React
import { useState } from 'react'
import { Alert, NativeSyntheticEvent, ScrollView, StyleSheet, View } from 'react-native'

// Modules
import { BottomScrimView, EntranceView, GlassPillView, GlassSurfaceView, LcdPanelView, PView, ReflowView, SectionHeaderView, SwapView, TitleBarView, TopBarView, WallName, WallView, coverSeedOf, pluralize, useLocalization, useTheme } from '@/core'
import { MiniPlayerView, formatTime, usePlayer } from '@/player'

// UI
import { AlbumTileView } from '../../components/AlbumTileView/AlbumTileView'
import { ArtistRowView } from '../../components/ArtistRowView/ArtistRowView'
import { CuePadView } from '../../components/CuePadView/CuePadView'
import { SongRowView } from '../../components/SongRowView/SongRowView'
import { TopResultView } from '../../components/TopResultView/TopResultView'

// Types
import { BookmarkFilter } from '../../../domain/types/bookmarkFilter/bookmarkFilter'
import { SearchScope } from '../../../domain/types/searchScope/searchScope'
import { TopResult } from '../../../domain/types/searchResults/searchResults'
import { TopResultKind } from '../../../domain/types/topResultKind/topResultKind'

// Third-Party Libs
import { Stack, useIsFocused } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'

// Hooks
import { useLibrary } from '../../hooks/useLibrary/useLibrary'


const numberDigits = 2

const rowNumber = (index: number) => {
  return `${index + 1}`.padStart(numberDigits, '0')
}

export function SearchScreen() {
  const theme = useTheme()
  const localization = useLocalization()
  const isFocused = useIsFocused()
  const library = useLibrary()
  const player = usePlayer()
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState(SearchScope.All)
  const dict = localization.dict
  const currentTrackId = player.track?.id ?? ''
  const pads = library.bookmarkPads(
    player.allBookmarks,
    library.songs,
    currentTrackId,
    BookmarkFilter.All,
  )
  const results = library.searchLibrary(query, library.songs, library.albums, pads, dict.mark)
  const foundSongs = results.songs.map((hit) => hit.song)
  const hasQuery = query.trim().length > 0
  const hitCount =
    results.songs.length + results.albums.length + results.artists.length + results.marks.length

  const isShown = (target: SearchScope) => {
    return scope === SearchScope.All || scope === target
  }

  const describeTop = (topResult: TopResult) => {
    if (topResult.kind === TopResultKind.Artist) {
      const artist = topResult.hit.artist

      return {
        title: artist.name,
        ranges: topResult.hit.nameRanges,
        seed: artist.coverSeed,
        uri: artist.artworkUri,
        isRound: true,
        meta: `${dict.artist} · ${pluralize(artist.albumCount, dict.albumOne, dict.albumMany)} · ${pluralize(artist.songCount, dict.songOne, dict.songMany)}`,
      }
    }

    if (topResult.kind === TopResultKind.Album) {
      const album = topResult.hit.album

      return {
        title: album.title,
        ranges: topResult.hit.titleRanges,
        seed: album.title,
        uri: album.artworkUri,
        isRound: false,
        meta: album.year
          ? `${dict.album} · ${album.artist} · ${album.year}`
          : `${dict.album} · ${album.artist}`,
      }
    }

    const song = topResult.hit.song

    return {
      title: song.title,
      ranges: topResult.hit.titleRanges,
      seed: coverSeedOf(song),
      uri: song.artworkUri,
      isRound: false,
      meta: `${dict.song} · ${song.artist ? song.artist : dict.unknownArtist}`,
    }
  }

  function handleQueryChange(event: NativeSyntheticEvent<{ text: string }>) {
    setQuery(event.nativeEvent.text)
  }

  function handleCancel() {
    setQuery('')
  }

  function handleAllScope() {
    setScope(SearchScope.All)
  }

  function handleSongsScope() {
    setScope(SearchScope.Songs)
  }

  function handleAlbumsScope() {
    setScope(SearchScope.Albums)
  }

  function handleArtistsScope() {
    setScope(SearchScope.Artists)
  }

  function handleMarksScope() {
    setScope(SearchScope.Marks)
  }

  function handleSongPress(index: number) {
    player.playQueue(foundSongs, index, dict.search)
  }

  function handleSongLongPress(index: number) {
    const song = foundSongs[index]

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

  function handleMarkPress(index: number) {
    const pad = results.marks[index].pad
    const songIndex = library.songs.findIndex((song) => song.id === pad.track.id)

    player.playQueue(library.songs, songIndex, dict.library, pad.bookmark.position)
  }

  function handleTopPlay() {
    const topResult = results.topResult

    if (!topResult) {
      return
    }

    if (topResult.kind === TopResultKind.Artist) {
      handleArtistPress(topResult.hit.artist.name)

      return
    }

    if (topResult.kind === TopResultKind.Album) {
      handleAlbumPress(topResult.hit.album.title)

      return
    }

    handleSongPress(foundSongs.findIndex((song) => song.id === topResult.hit.song.id))
  }

  function topResultSection() {
    if (scope !== SearchScope.All || !results.topResult) {
      return null
    }

    const top = describeTop(results.topResult)

    return (
      <ReflowView>
        <EntranceView isShown={isFocused}>
          <SectionHeaderView title={dict.topResult} />

          <SwapView swapKey={`${results.topResult.kind}-${top.title}`}>
            <TopResultView
              isRound={top.isRound}
              meta={top.meta}
              onPlay={handleTopPlay}
              playLabel={dict.play}
              seed={top.seed}
              title={top.title}
              titleRanges={top.ranges}
              uri={top.uri}
            />
          </SwapView>
        </EntranceView>
      </ReflowView>
    )
  }

  function songsSection() {
    if (!isShown(SearchScope.Songs) || results.songs.length === 0) {
      return null
    }

    const songsTitle = `${dict.songs} · ${results.songs.length}`

    return (
      <ReflowView style={styles.section}>
        <EntranceView isShown={isFocused}>
          {scope === SearchScope.Songs
            ? (
              <SectionHeaderView title={songsTitle} />
            )
            : (
              <SectionHeaderView
                link={dict.seeAll}
                onLinkPress={handleSongsScope}
                title={songsTitle}
              />
            )
          }

          <LcdPanelView style={styles.songList}>
            {results.songs.map((hit, index) => (
              <ReflowView key={hit.song.id}>
                <SongRowView
                  artist={hit.song.artist ? hit.song.artist : dict.unknownArtist}
                  artistRanges={hit.artistRanges}
                  durationText={formatTime(hit.song.duration)}
                  hasDivider={index > 0}
                  index={index}
                  isCurrent={hit.song.id === currentTrackId}
                  number={rowNumber(index)}
                  onLongPress={handleSongLongPress}
                  onPress={handleSongPress}
                  title={hit.song.title}
                  titleRanges={hit.titleRanges}
                />
              </ReflowView>
            ))}
          </LcdPanelView>
        </EntranceView>
      </ReflowView>
    )
  }

  function albumsSection() {
    if (!isShown(SearchScope.Albums) || results.albums.length === 0) {
      return null
    }

    return (
      <ReflowView style={styles.section}>
        <EntranceView isShown={isFocused}>
          <SectionHeaderView title={`${dict.albums} · ${results.albums.length}`} />

          <ScrollView
            contentContainerStyle={styles.rail}
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {results.albums.map((hit) => (
              <ReflowView key={hit.album.id}>
                <AlbumTileView
                  artist={hit.album.artist}
                  artistRanges={hit.artistRanges}
                  onPress={handleAlbumPress}
                  title={hit.album.title}
                  titleRanges={hit.titleRanges}
                  uri={hit.album.artworkUri}
                />
              </ReflowView>
            ))}
          </ScrollView>
        </EntranceView>
      </ReflowView>
    )
  }

  function artistsSection() {
    if (!isShown(SearchScope.Artists) || results.artists.length === 0) {
      return null
    }

    return (
      <ReflowView style={styles.section}>
        <EntranceView isShown={isFocused}>
          <SectionHeaderView title={`${dict.artists} · ${results.artists.length}`} />

          <GlassSurfaceView style={styles.artistList}>
            {results.artists.map((hit, index) => (
              <ReflowView key={hit.artist.name}>
                <ArtistRowView
                  coverSeed={hit.artist.coverSeed}
                  hasDivider={index > 0}
                  meta={`${pluralize(hit.artist.albumCount, dict.albumOne, dict.albumMany)} · ${pluralize(hit.artist.songCount, dict.songOne, dict.songMany)}`}
                  name={hit.artist.name}
                  nameRanges={hit.nameRanges}
                  onPress={handleArtistPress}
                  uri={hit.artist.artworkUri}
                />
              </ReflowView>
            ))}
          </GlassSurfaceView>
        </EntranceView>
      </ReflowView>
    )
  }

  function marksSection() {
    if (!isShown(SearchScope.Marks) || results.marks.length === 0) {
      return null
    }

    return (
      <ReflowView style={styles.section}>
        <EntranceView isShown={isFocused}>
          <SectionHeaderView title={`${dict.marks} · ${results.marks.length}`} />

          <View style={styles.pads}>
            {results.marks.map((hit, index) => (
              <ReflowView key={hit.pad.bookmark.id} style={styles.padCell}>
                <CuePadView
                  index={index}
                  isLive={hit.pad.isLive}
                  jumpLabel={dict.jump}
                  name={hit.name}
                  onPress={handleMarkPress}
                  progress={
                    hit.pad.track.duration > 0
                      ? hit.pad.bookmark.position / hit.pad.track.duration
                      : 0
                  }
                  seed={coverSeedOf(hit.pad.track)}
                  subtitle={`${hit.pad.track.title} · ${hit.pad.track.artist ? hit.pad.track.artist : dict.unknownArtist}`}
                  uri={hit.pad.track.artworkUri}
                  timeText={formatTime(hit.pad.bookmark.position)}
                />
              </ReflowView>
            ))}
          </View>
        </EntranceView>
      </ReflowView>
    )
  }

  function body() {
    if (!hasQuery) {
      return (
        <EntranceView isShown={isFocused}>
          <PView style={[styles.message, { color: theme.color.textSecondary }]}>
            {library.songs.length > 0 ? dict.searchHint : dict.libraryEmpty}
          </PView>
        </EntranceView>
      )
    }

    if (hitCount === 0) {
      return (
        <EntranceView isShown={isFocused}>
          <PView
            style={[styles.message, { color: theme.color.textSecondary }]}
          >{`${dict.noResults} “${query.trim()}”`}</PView>
        </EntranceView>
      )
    }

    return (
      <View>
        {topResultSection()}

        {songsSection()}

        {albumsSection()}

        {artistsSection()}

        {marksSection()}
      </View>
    )
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerSearchBarOptions: {
            autoCapitalize: 'none',
            onCancelButtonPress: handleCancel,
            onChangeText: handleQueryChange,
            placeholder: dict.searchPlaceholder,
          },
        }}
      />

      <WallView name={WallName.Search} />

      <SafeAreaView edges={['top']} style={styles.safe}>
        <View style={styles.header}>
          <TopBarView>
            <TitleBarView label={dict.search} />
          </TopBarView>

          <ScrollView
            contentContainerStyle={styles.scopes}
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            <GlassPillView
              active={scope === SearchScope.All}
              label={dict.all}
              onPress={handleAllScope}
              size="scope"
            />

            <GlassPillView
              active={scope === SearchScope.Songs}
              label={dict.songs}
              onPress={handleSongsScope}
              size="scope"
            />

            <GlassPillView
              active={scope === SearchScope.Albums}
              label={dict.albums}
              onPress={handleAlbumsScope}
              size="scope"
            />

            <GlassPillView
              active={scope === SearchScope.Artists}
              label={dict.artists}
              onPress={handleArtistsScope}
              size="scope"
            />

            <GlassPillView
              active={scope === SearchScope.Marks}
              label={dict.marks}
              onPress={handleMarksScope}
              size="scope"
            />
          </ScrollView>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          contentInsetAdjustmentBehavior="automatic"
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {body()}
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
  header: {
    gap: 12,
    paddingBottom: 12,
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  message: {
    marginTop: 24,
    paddingHorizontal: 12,
    textAlign: 'center',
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
    paddingHorizontal: 4,
  },
  safe: {
    flex: 1,
  },
  scopes: {
    gap: 6,
    paddingHorizontal: 4,
  },
  screen: {
    flex: 1,
  },
  scroll: {
    paddingBottom: 84,
    paddingHorizontal: 16,
  },
  section: {
    marginBottom: 18,
  },
  songList: {
    padding: 6,
  },
})
