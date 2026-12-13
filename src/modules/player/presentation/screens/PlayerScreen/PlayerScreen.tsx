// React
import { useEffect, useState } from 'react'
import { Alert, StyleSheet, View } from 'react-native'

// Modules
import { ArtworkWallView, BottomScrimView, ChipView, CircleButtonView, EntranceView, GlassSurfaceView, SwapKind, TitleBarView, TopBarView, TransportButtonView, coverSeedOf, useLocalization, useTheme } from '@/core'

// UI
import { ArtworkCardView } from '../../components/ArtworkCardView/ArtworkCardView'
import { DeckLcdView, DeckStateIcon } from '../../components/DeckLcdView/DeckLcdView'
import { MixerView } from '../../components/MixerView/MixerView'
import { QueueRow } from '../../components/QueueRowView/QueueRowView'
import { QueueSheetView, queueSheetHeadHeight } from '../../components/QueueSheetView/QueueSheetView'
import { SeekBarView } from '../../components/SeekBarView/SeekBarView'

// Helpers
import { formatTime } from '../../../helpers/formatTime/formatTime'
import { marqueeText } from '../../../helpers/marqueeText/marqueeText'
import { padTime } from '../../../helpers/padTime/padTime'

// Types
import { PlaybackState } from '../../../domain/types/playbackState/playbackState'
import { TrackStep } from '../../../domain/types/trackStep/trackStep'

// Third-Party Libs
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router'
import { SFSymbol, SymbolView } from 'expo-symbols'
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'

// Hooks
import { usePlayer } from '../../hooks/usePlayer/usePlayer'
import { useSpectrum } from '../../hooks/useSpectrum/useSpectrum'


const transportIconSize = 21
const brandIconSize = 13
const circleIconSize = 20
const markIconSize = 12
const spectrumBarCount = 16
const counterDigits = 2
const kilohertz = 1000
const sinkDistance = 24
const sinkScale = 0.06
const topBarInset = 4
const topBarHeight = 44
const sheetTopGap = 8
const sheetOpenTop = topBarInset + topBarHeight + sheetTopGap
const brandName = 'LiquidAmp'
const unknownValue = '--'
const emptyTime = '--:--'
const emptyCoverSeed = 'liquidamp'
const miniPlayerSource = 'mini'

const stateIconByPlayback: Record<PlaybackState, DeckStateIcon> = {
  [PlaybackState.Playing]: 'play.fill',
  [PlaybackState.Paused]: 'pause.fill',
  [PlaybackState.Stopped]: 'stop.fill',
}

const swapByStep: Record<TrackStep, SwapKind> = {
  [TrackStep.Forward]: SwapKind.Forward,
  [TrackStep.Back]: SwapKind.Back,
  [TrackStep.Jump]: SwapKind.Fade,
}

const counter = (value: number) => {
  return `${value}`.padStart(counterDigits, '0')
}

export function PlayerScreen() {
  const theme = useTheme()
  const localization = useLocalization()
  const router = useRouter()
  const isFocused = useIsFocused()
  const params = useLocalSearchParams<{ from?: string }>()
  const player = usePlayer()
  const [isRemainingShown, setIsRemainingShown] = useState(false)
  const [isSelecting, setIsSelecting] = useState(false)
  const [selectedIndices, setSelectedIndices] = useState<number[]>([])
  const isOpenedFromMini = params.from === miniPlayerSource
  const entranceVariant = isOpenedFromMini ? 'expand' : 'rise'
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const sheetProgress = useSharedValue(0)
  const isPlaying = player.playbackState === PlaybackState.Playing
  const isPaused = player.playbackState === PlaybackState.Paused
  const spectrum = useSpectrum(spectrumBarCount, isPlaying)
  const track = player.track
  const hasTrack = player.hasTrack
  const coverSeed = track ? coverSeedOf(track) : emptyCoverSeed
  const artistLabel = (artist: string) => {
    if (artist) {
      return artist
    }

    return localization.dict.unknownArtist
  }
  const trackNumber = player.queueIndex + 1
  // eslint-disable-next-line no-restricted-syntax -- Index 0 is the first track in the queue.
  const nextTrack = player.nextIndex === undefined ? undefined : player.queue[player.nextIndex]
  const upNextText = nextTrack ? `${(player.nextIndex ?? 0) + 1}. ${artistLabel(nextTrack.artist)} - ${nextTrack.title}` : ''
  const queueCounter = hasTrack ? `${counter(trackNumber)}/${counter(player.queue.length)}` : `${unknownValue}/${unknownValue}`
  const durationOf = (index: number, duration: number) => (index === player.queueIndex ? player.duration : duration)
  const elapsedBefore = player.queue.slice(0, player.queueIndex).reduce((sum, queued, index) => sum + durationOf(index, queued.duration), 0)
  const queueLength = player.queue.reduce((sum, queued, index) => sum + durationOf(index, queued.duration), 0)
  const timeText = !hasTrack ? emptyTime : isRemainingShown ? `-${formatTime(player.duration - player.position)}` : padTime(player.position)
  const cardTag = track?.album && track.year ? `${track.album} · ${track.year}` : track ? artistLabel(track.artist) : ''
  const marqueeLine = track ? marqueeText(trackNumber, artistLabel(track.artist), track.title, player.duration) : localization.dict.nothingPlaying
  const bookmarkPositions = player.bookmarks.map((bookmark) => bookmark.position)
  const bookmarkLine = player.bookmarks.map((bookmark) => `${formatTime(bookmark.position)} ${localization.dict.mark} ${bookmark.number}`).join(' · ')
  const queueRows: QueueRow[] = player.queue.map((queued, index) => {
    return {
      key: `${queued.id}-${index}`,
      number: counter(index + 1),
      title: queued.title,
      artist: artistLabel(queued.artist),
      durationText: formatTime(durationOf(index, queued.duration)),
      isCurrent: index === player.queueIndex,
      isSelected: selectedIndices.includes(index),
    }
  })
  const fadeStyle = useAnimatedStyle(() => {
    // The sheet stretches past its ends, while the deck stops at full fade.
    const amount = Math.min(1, Math.max(0, sheetProgress.get()))

    return {
      opacity: 1 - amount,
      transform: [{ translateY: amount * sinkDistance }, { scale: 1 - amount * sinkScale }],
    }
  })

  useEffect(() => {
    // The next plain tab switch should rise, not expand again.
    if (!isFocused && isOpenedFromMini) {
      router.setParams({ from: undefined })
    }
  }, [isFocused, isOpenedFromMini, router])

  function handleMorePress() {
    router.push('/gallery')
  }

  function handleTimePress() {
    setIsRemainingShown((isShown) => !isShown)
  }

  function handleSheetOpenChange(isOpen: boolean) {
    setIsSheetOpen(isOpen)
  }

  function handleRowPress(index: number) {
    if (!player.hasTrack) {
      return
    }

    if (isSelecting) {
      setSelectedIndices((current) => {
        if (current.includes(index)) {
          return current.filter((item) => item !== index)
        }

        return [...current, index]
      })

      return
    }

    player.playAt(index)
  }

  function handleLeaveSelection() {
    setIsSelecting(false)
    setSelectedIndices([])
  }

  function handleSelect() {
    if (isSelecting) {
      handleLeaveSelection()

      return
    }

    setIsSelecting(true)
  }

  function handleRemoveSelected() {
    player.removeFromQueue(selectedIndices)
    handleLeaveSelection()
  }

  function handleAddSongs() {
    router.navigate('/library')
  }

  function handleClearQueue() {
    player.clearQueue()
    handleLeaveSelection()
  }

  function handleMisc() {
    Alert.alert(localization.dict.clearQueue, undefined, [
      { text: localization.dict.clearQueue, onPress: handleClearQueue },
      { text: localization.dict.cancel, style: 'cancel' },
    ])
  }

  function transportIcon(name: SFSymbol) {
    return (
      <SymbolView
        name={name}
        size={transportIconSize}
        tintColor={theme.color.text}
      />
    )
  }

  return (
    <View style={styles.screen}>
      <ArtworkWallView seed={coverSeed} uri={track?.artworkUri} />

      <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
        <QueueSheetView
          addLabel={localization.dict.add}
          areRowsDisabled={!hasTrack}
          counterText={queueCounter}
          isOpen={isSheetOpen}
          isRemoveDisabled={selectedIndices.length === 0}
          isSelecting={isSelecting}
          miscLabel={localization.dict.misc}
          onAdd={handleAddSongs}
          onMisc={handleMisc}
          onOpenChange={handleSheetOpenChange}
          onRemove={handleRemoveSelected}
          onRowPress={handleRowPress}
          onSelect={handleSelect}
          openTop={sheetOpenTop}
          progress={sheetProgress}
          removeLabel={localization.dict.remove}
          rows={queueRows}
          selectLabel={localization.dict.select}
          title={`${localization.dict.playlist} · ${player.queueTitle}`}
          totalText={`${padTime(elapsedBefore + player.position)}/${padTime(queueLength)}`}
          upNextLabel={localization.dict.upNext}
          upNextText={upNextText}
        >
          <View style={styles.stack}>
            <TopBarView>
              <TitleBarView
                icon={
                  <SymbolView
                    name="bolt.fill"
                    size={brandIconSize}
                    tintColor={theme.color.amber}
                  />
                }
                label={brandName}
              />

              <CircleButtonView
                accessibilityLabel={localization.dict.more}
                icon={
                  <SymbolView
                    name="ellipsis"
                    size={circleIconSize}
                    tintColor={theme.color.text}
                  />
                }
                onPress={handleMorePress}
              />
            </TopBarView>

            <Animated.View style={[styles.card, fadeStyle]}>
              <EntranceView
                isShown={isFocused}
                style={styles.fill}
                variant={entranceVariant}
              >
                <ArtworkCardView
                  expandLabel={localization.dict.fullScreen}
                  seed={coverSeed}
                  swapKind={swapByStep[player.trackStep]}
                  tag={cardTag}
                  uri={track?.artworkUri}
                />
              </EntranceView>
            </Animated.View>

            <Animated.View style={fadeStyle}>
              <EntranceView
                index={1}
                isShown={isFocused}
                variant={entranceVariant}
              >
                <GlassSurfaceView style={styles.deck}>
                  <DeckLcdView
                    bitrateText={track?.bitrate ? `${track.bitrate}` : unknownValue}
                    bookmarkText={`${localization.dict.bookmarkShort} ${player.bookmarks.length}`}
                    isScrolling={isPlaying}
                    isStereo={(track?.channels ?? 2) > 1}
                    levels={spectrum.levels}
                    marqueeText={marqueeLine}
                    monoLabel={localization.dict.mono}
                    onTimePress={handleTimePress}
                    peaks={spectrum.peaks}
                    sampleRateText={track?.sampleRate ? `${Math.round(track.sampleRate / kilohertz)}` : unknownValue}
                    stateIcon={stateIconByPlayback[player.playbackState]}
                    stereoLabel={localization.dict.stereo}
                    timeLabel={localization.dict.timeMode}
                    timeText={timeText}
                    trackText={`${localization.dict.trackShort} ${queueCounter}`}
                  />

                  <SeekBarView
                    key={track ? track.id : emptyCoverSeed}
                    accessibilityLabel={localization.dict.seek}
                    duration={player.duration}
                    isGliding={isPlaying}
                    marks={bookmarkPositions}
                    middleText={bookmarkLine}
                    onSeek={player.seek}
                    position={player.position}
                  />

                  <MixerView
                    balanceLabel={localization.dict.balance}
                    onVolumeChange={player.setVolume}
                    volume={player.volume}
                    volumeLabel={localization.dict.volume}
                  />

                  <GlassSurfaceView interactive style={styles.transport}>
                    <TransportButtonView
                      accessibilityLabel={localization.dict.previous}
                      disabled={!hasTrack}
                      icon={transportIcon('backward.end.fill')}
                      onPress={player.previous}
                    />

                    <TransportButtonView
                      accessibilityLabel={localization.dict.play}
                      active={isPlaying}
                      disabled={!hasTrack}
                      icon={transportIcon('play.fill')}
                      onPress={player.play}
                    />

                    <TransportButtonView
                      accessibilityLabel={localization.dict.pause}
                      active={isPaused}
                      disabled={!hasTrack}
                      icon={transportIcon('pause.fill')}
                      onPress={player.pause}
                    />

                    <TransportButtonView
                      accessibilityLabel={localization.dict.next}
                      disabled={!hasTrack || !player.isNextEnabled}
                      icon={transportIcon('forward.end.fill')}
                      onPress={player.next}
                    />
                  </GlassSurfaceView>

                  <View style={styles.chips}>
                    <ChipView
                      active={player.isShuffleOn}
                      label={localization.dict.shuffle}
                      onPress={player.toggleShuffle}
                      style={styles.chip}
                    />

                    <ChipView
                      active={player.isRepeatOn}
                      label={localization.dict.repeat}
                      onPress={player.toggleRepeat}
                      style={styles.chip}
                    />

                    <ChipView
                      disabled={!hasTrack}
                      icon={
                        <SymbolView
                          name="bookmark.fill"
                          size={markIconSize}
                          tintColor={theme.color.amber}
                        />
                      }
                      label={localization.dict.mark}
                      marked
                      onPress={player.addBookmark}
                      style={styles.chip}
                    />
                  </View>
                </GlassSurfaceView>
              </EntranceView>
            </Animated.View>
          </View>
        </QueueSheetView>
      </SafeAreaView>

      <BottomScrimView />
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 0,
  },
  chip: {
    flex: 1,
  },
  chips: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  deck: {
    borderRadius: 34,
    gap: 0,
    padding: 12,
  },
  fill: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  stack: {
    flex: 1,
    gap: 12,
    paddingBottom: queueSheetHeadHeight + 24,
    paddingHorizontal: 12,
    paddingTop: topBarInset,
  },
  transport: {
    borderRadius: 999,
    flexDirection: 'row',
    gap: 2,
    marginTop: 14,
    padding: 5,
  },
})
