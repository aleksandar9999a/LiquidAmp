// React
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// UI
import { CoverView, GlassSurfaceView, H5View, IconButtonView, LcdPanelView, PressableView, SevenSegmentView, SmallView, coverSeedOf, useTheme } from '@/core'
import { SpectrumBarsView } from '../SpectrumBarsView/SpectrumBarsView'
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
  style?: StyleProp<ViewStyle>
}

export function MiniPlayerView({ nextLabel, openLabel, pauseLabel, playLabel, style }: MiniPlayerViewProps) {
  const theme = useTheme()
  const router = useRouter()
  const player = usePlayer()
  const isPlaying = player.playbackState === PlaybackState.Playing
  const spectrum = useSpectrum(spectrumBarCount, isPlaying)

  function handleOpen() {
    router.navigate('/')
  }

  function handleToggle() {
    if (isPlaying) {
      player.pause()

      return
    }

    player.play()
  }

  return (
    <GlassSurfaceView interactive style={[styles.bar, style]}>
      <PressableView
        accessibilityLabel={openLabel}
        onPress={handleOpen}
        style={styles.open}
      >
        <CoverView seed={coverSeedOf(player.track)} style={styles.cover} />

        <View style={styles.info}>
          <H5View numberOfLines={1}>{player.track.title}</H5View>

          <SmallView numberOfLines={1} style={{ color: theme.color.textSecondary }}>{player.track.artist}</SmallView>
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
          <SymbolView
            name={isPlaying ? 'pause.fill' : 'play.fill'}
            size={buttonIconSize}
            tintColor={theme.color.text}
          />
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
    borderRadius: 22,
    height: 44,
    width: 44,
  },
  info: {
    flex: 1,
    minWidth: 0,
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
