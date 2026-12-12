// React
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

// UI
import { ArtworkWallView, BottomScrimView, ChipView, CircleButtonView, GlassSurfaceView, TitleBarView, TopBarView, TransportButtonView, coverSeedOf, useLocalization, useTheme } from '@/core'
import { ArtworkCardView } from '../../components/ArtworkCardView/ArtworkCardView'
import { DeckLcdView, DeckStateIcon } from '../../components/DeckLcdView/DeckLcdView'
import { MixerView } from '../../components/MixerView/MixerView'
import { QueueRow } from '../../components/QueueRowView/QueueRowView'
import { QueueSheetView, queueSheetHeadHeight } from '../../components/QueueSheetView/QueueSheetView'
import { SeekBarView } from '../../components/SeekBarView/SeekBarView'
import { formatTime } from '../../../helpers/formatTime/formatTime'
import { marqueeText } from '../../../helpers/marqueeText/marqueeText'
import { padTime } from '../../../helpers/padTime/padTime'

// Types
import { PlaybackState } from '../../../domain/types/playbackState/playbackState'

// Third-Party Libs
import { useRouter } from 'expo-router'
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
// Reaches past the tab bar so the resting sheet keeps going under the glass.
const sheetOverhang = 160
const brandName = 'LiquidAmp'
const unknownValue = '--'

const stateIconByPlayback: Record<PlaybackState, DeckStateIcon> = {
  [PlaybackState.Playing]: 'play.fill',
  [PlaybackState.Paused]: 'pause.fill',
  [PlaybackState.Stopped]: 'stop.fill',
}

const counter = (value: number) => {
  return `${value}`.padStart(counterDigits, '0')
}

export function PlayerScreen() {
  const theme = useTheme()
  const localization = useLocalization()
  const router = useRouter()
  const player = usePlayer()
  const [isRemainingShown, setIsRemainingShown] = useState(false)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const sheetProgress = useSharedValue(0)
  const isPlaying = player.playbackState === PlaybackState.Playing
  const isPaused = player.playbackState === PlaybackState.Paused
  const isStopped = player.playbackState === PlaybackState.Stopped
  const spectrum = useSpectrum(spectrumBarCount, isPlaying)
  const track = player.track
  const trackNumber = player.queueIndex + 1
  const nextTrack = player.nextIndex === undefined ? undefined : player.queue[player.nextIndex]
  const upNextText = nextTrack === undefined ? '' : `${(player.nextIndex ?? 0) + 1}. ${nextTrack.artist} - ${nextTrack.title}`
  const queueCounter = `${counter(trackNumber)}/${counter(player.queue.length)}`
  const durationOf = (index: number, duration: number) => (index === player.queueIndex ? player.duration : duration)
  const elapsedBefore = player.queue.slice(0, player.queueIndex).reduce((sum, queued, index) => sum + durationOf(index, queued.duration), 0)
  const queueLength = player.queue.reduce((sum, queued, index) => sum + durationOf(index, queued.duration), 0)
  const timeText = isRemainingShown ? `-${formatTime(player.duration - player.position)}` : padTime(player.position)
  const cardTag = track.album !== undefined && track.year !== undefined ? `${track.album} · ${track.year}` : track.artist
  const bookmarkPositions = player.bookmarks.map((bookmark) => bookmark.position)
  const bookmarkLine = player.bookmarks.map((bookmark) => `${formatTime(bookmark.position)} ${localization.dict.mark} ${bookmark.number}`).join(' · ')
  const queueRows: QueueRow[] = player.queue.map((queued, index) => {
    return {
      key: `${queued.id}-${index}`,
      number: `${index + 1}.`,
      text: `${queued.artist} - ${queued.title}`,
      durationText: formatTime(durationOf(index, queued.duration)),
      isCurrent: index === player.queueIndex,
    }
  })
  const fadeStyle = useAnimatedStyle(() => {
    const amount = sheetProgress.get()

    return {
      opacity: 1 - amount,
      transform: [{ translateY: amount * sinkDistance }, { scale: 1 - amount * sinkScale }],
    }
  })

  function handleMorePress() {
    router.push('/gallery')
  }

  function handleEjectPress() {
    router.push('/library')
  }

  function handleTimePress() {
    setIsRemainingShown((isShown) => !isShown)
  }

  function handleListPress() {
    setIsSheetOpen((isOpen) => !isOpen)
  }

  function handleSheetOpenChange(isOpen: boolean) {
    setIsSheetOpen(isOpen)
  }

  function handleRowPress(index: number) {
    player.playAt(index)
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
      <ArtworkWallView seed={coverSeedOf(track)} />

      <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
        <View style={styles.area}>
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
              <ArtworkCardView
                expandLabel={localization.dict.fullScreen}
                seed={coverSeedOf(track)}
                tag={cardTag}
              />
            </Animated.View>

            <Animated.View style={fadeStyle}>
              <GlassSurfaceView style={styles.deck}>
                <DeckLcdView
                  bitrateText={track.bitrate === undefined ? unknownValue : `${track.bitrate}`}
                  bookmarkText={`${localization.dict.bookmarkShort} ${player.bookmarks.length}`}
                  isScrolling={isPlaying}
                  isStereo={(track.channels ?? 2) > 1}
                  levels={spectrum.levels}
                  marqueeText={marqueeText(trackNumber, track.artist, track.title, player.duration)}
                  monoLabel={localization.dict.mono}
                  onTimePress={handleTimePress}
                  peaks={spectrum.peaks}
                  sampleRateText={track.sampleRate === undefined ? unknownValue : `${Math.round(track.sampleRate / kilohertz)}`}
                  stateIcon={stateIconByPlayback[player.playbackState]}
                  stereoLabel={localization.dict.stereo}
                  timeLabel={localization.dict.timeMode}
                  timeText={timeText}
                  trackText={`${localization.dict.trackShort} ${queueCounter}`}
                />

                <SeekBarView
                  accessibilityLabel={localization.dict.seek}
                  duration={player.duration}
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
                    icon={transportIcon('backward.end.fill')}
                    onPress={player.previous}
                  />

                  <TransportButtonView
                    accessibilityLabel={localization.dict.play}
                    active={isPlaying}
                    icon={transportIcon('play.fill')}
                    onPress={player.play}
                  />

                  <TransportButtonView
                    accessibilityLabel={localization.dict.pause}
                    active={isPaused}
                    icon={transportIcon('pause.fill')}
                    onPress={player.pause}
                  />

                  <TransportButtonView
                    accessibilityLabel={localization.dict.stop}
                    active={isStopped}
                    icon={transportIcon('stop.fill')}
                    onPress={player.stop}
                  />

                  <TransportButtonView
                    accessibilityLabel={localization.dict.next}
                    disabled={!player.isNextEnabled}
                    icon={transportIcon('forward.end.fill')}
                    onPress={player.next}
                  />

                  <TransportButtonView
                    accessibilityLabel={localization.dict.openFiles}
                    icon={transportIcon('eject.fill')}
                    onPress={handleEjectPress}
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
                    active={isSheetOpen}
                    label={localization.dict.list}
                    onPress={handleListPress}
                    style={styles.chip}
                  />

                  <ChipView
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
            </Animated.View>
          </View>

          <View pointerEvents="box-none" style={styles.sheetClip}>
            <View pointerEvents="box-none" style={styles.sheetArea}>
              <QueueSheetView
                addLabel={localization.dict.add}
                counterText={queueCounter}
                isOpen={isSheetOpen}
                miscLabel={localization.dict.misc}
                onOpenChange={handleSheetOpenChange}
                onRowPress={handleRowPress}
                progress={sheetProgress}
                removeLabel={localization.dict.remove}
                rows={queueRows}
                selectLabel={localization.dict.select}
                title={`${localization.dict.playlist} · ${player.queueTitle}`}
                totalText={`${padTime(elapsedBefore + player.position)}/${padTime(queueLength)}`}
                upNextLabel={localization.dict.upNext}
                upNextText={upNextText}
              />
            </View>
          </View>
        </View>
      </SafeAreaView>

      <BottomScrimView />
    </View>
  )
}

const styles = StyleSheet.create({
  area: {
    flex: 1,
  },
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
  safe: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  sheetArea: {
    flex: 1,
    marginBottom: sheetOverhang + 12,
  },
  sheetClip: {
    bottom: -sheetOverhang,
    left: 0,
    overflow: 'hidden',
    paddingHorizontal: 12,
    position: 'absolute',
    right: 0,
    top: topBarInset + topBarHeight + sheetTopGap,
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
