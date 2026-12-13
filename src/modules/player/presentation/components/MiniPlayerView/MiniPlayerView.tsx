// React
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// Modules
import { CoverView, GlassSurfaceView, H5View, IconButtonView, LcdPanelView, PressableView, SevenSegmentView, SmallView, SwapKind, SwapView, coverSeedOf, useTheme } from '@/core'

// UI
import { SpectrumBarsView } from '../SpectrumBarsView/SpectrumBarsView'

// Helpers
import { formatTime } from '../../../helpers/formatTime/formatTime'

// Types
import { PlaybackState } from '../../../domain/types/playbackState/playbackState'

// Third-Party Libs
import { useRouter } from 'expo-router'
import { SymbolView } from 'expo-symbols'

// Hooks
import { usePlayer } from '../../hooks/usePlayer/usePlayer'
import { useSpectrum } from '../../hooks/useSpectrum/useSpectrum'


const digitHeight = 14
const spectrumBarCount = 6
const spectrumWidth = 26
const spectrumHeight = 16
const buttonIconSize = 20

type MiniPlayerViewProps = {
  nextLabel: string
  openLabel: string
  pauseLabel: string
  playLabel: string
  unknownArtistLabel: string
  style?: StyleProp<ViewStyle>
}

export function MiniPlayerView({ nextLabel, openLabel, pauseLabel, playLabel, unknownArtistLabel, style }: MiniPlayerViewProps) {
  const theme = useTheme()
  const router = useRouter()
  const player = usePlayer()
  const isPlaying = player.playbackState === PlaybackState.Playing
  const spectrum = useSpectrum(spectrumBarCount, isPlaying)
  const track = player.track
  const toggleIcon = isPlaying ? 'pause.fill' : 'play.fill'

  function handleOpen() {
    router.navigate({ pathname: '/', params: { from: 'mini' } })
  }

  function handleToggle() {
    if (isPlaying) {
      player.pause()

      return
    }

    player.play()
  }

  if (!track) {
    return null
  }

  const coverSeed = coverSeedOf(track)

  return (
    <GlassSurfaceView interactive style={[styles.bar, style]}>
      <PressableView
        accessibilityLabel={openLabel}
        onPress={handleOpen}
        style={styles.open}
      >
        <SwapView style={styles.cover} swapKey={track.artworkUri ?? coverSeed}>
          <CoverView
            seed={coverSeed}
            style={styles.coverArt}
            uri={track.artworkUri}
          />
        </SwapView>

        <View style={styles.info}>
          <SwapView kind={SwapKind.Rise} swapKey={track.id}>
            <H5View numberOfLines={1}>{track.title}</H5View>

            <SmallView numberOfLines={1} style={{ color: theme.color.textSecondary }}>{track.artist ? track.artist : unknownArtistLabel}</SmallView>
          </SwapView>
        </View>

        <LcdPanelView style={styles.lcd}>
          <SevenSegmentView height={digitHeight} text={formatTime(player.position)} />

          <SpectrumBarsView
            height={spectrumHeight}
            levels={spectrum.levels}
            peaks={spectrum.peaks}
            size="mini"
            width={spectrumWidth}
          />
        </LcdPanelView>
      </PressableView>

      <IconButtonView
        accessibilityLabel={isPlaying ? pauseLabel : playLabel}
        icon={
          <SwapView kind={SwapKind.Pop} swapKey={toggleIcon}>
            <SymbolView
              name={toggleIcon}
              size={buttonIconSize}
              tintColor={theme.color.text}
            />
          </SwapView>
        }
        onPress={handleToggle}
        size="mini"
      />

      <IconButtonView
        accessibilityLabel={nextLabel}
        disabled={!player.isNextEnabled}
        icon={
          <SymbolView
            name="forward.end.fill"
            size={buttonIconSize}
            tintColor={player.isNextEnabled ? theme.color.text : theme.color.textTertiary}
          />
        }
        onPress={player.next}
        size="mini"
      />
    </GlassSurfaceView>
  )
}

const styles = StyleSheet.create({
  bar: {
    alignItems: 'center',
    borderRadius: 30,
    flexDirection: 'row',
    gap: 4,
    height: 60,
    paddingHorizontal: 8,
  },
  cover: {
    height: 44,
    width: 44,
  },
  coverArt: {
    borderRadius: 22,
    flex: 1,
  },
  info: {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
  },
  lcd: {
    alignItems: 'center',
    borderRadius: 10,
    flexDirection: 'row',
    gap: 6,
    height: 30,
    paddingHorizontal: 8,
  },
  open: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 10,
    minWidth: 0,
  },
})
