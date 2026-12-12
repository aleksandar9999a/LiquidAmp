// React
import { StyleSheet, View } from 'react-native'

// UI
import { GlassSurfaceView, H2View, H3View, LabelView, PView, SmallView, TransportButtonView, useLocalization, useTheme } from '@/core'
import { SeekBarView } from '../../components/SeekBarView/SeekBarView'
import { formatTime } from '../../../helpers/formatTime/formatTime'

// Types
import { PlaybackState } from '../../../domain/types/playbackState/playbackState'

// Third-Party Libs
import { SymbolView } from 'expo-symbols'
import { SafeAreaView } from 'react-native-safe-area-context'

// Hooks
import { usePlayer } from '../../hooks/usePlayer/usePlayer'


const transportIconSize = 21

export function PlayerScreen() {
  const theme = useTheme()
  const localization = useLocalization()
  const player = usePlayer()
  const isPlaying = player.playbackState === PlaybackState.Playing
  const isPaused = player.playbackState === PlaybackState.Paused
  const isStopped = player.playbackState === PlaybackState.Stopped

  function transportIcon(name: 'backward.fill' | 'forward.fill' | 'pause.fill' | 'play.fill' | 'stop.fill') {
    return (
      <SymbolView
        name={name}
        size={transportIconSize}
        tintColor={theme.color.text}
      />
    )
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.color.board }]}>
      <GlassSurfaceView style={styles.titleCap}>
        <LabelView style={{ color: theme.color.amber }}>LIQUIDAMP</LabelView>
      </GlassSurfaceView>

      <GlassSurfaceView style={styles.artCard}>
        <View style={[styles.art, { backgroundColor: theme.color.select }]} />
      </GlassSurfaceView>

      <GlassSurfaceView style={styles.deck}>
        <H2View>{player.track.title}</H2View>

        <PView style={{ color: theme.color.textSecondary }}>{player.track.artist}</PView>

        <SeekBarView
          accessibilityLabel={localization.dict.seek}
          duration={player.duration}
          onSeek={player.seek}
          position={player.position}
        />

        <View style={styles.times}>
          <H3View style={{ color: theme.color.lcd }}>{formatTime(player.position)}</H3View>

          <SmallView style={{ color: theme.color.textTertiary }}>{formatTime(player.duration)}</SmallView>
        </View>

        <GlassSurfaceView
          glassMode={theme.glassMode}
          interactive
          style={styles.transport}
          surface={theme.surface}
        >
          <TransportButtonView
            accessibilityLabel={localization.dict.previous}
            icon={transportIcon('backward.fill')}
            onPress={player.restart}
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
            disabled
            icon={transportIcon('forward.fill')}
          />
        </GlassSurfaceView>
      </GlassSurfaceView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  art: {
    aspectRatio: 16 / 9,
    width: '100%',
  },
  artCard: {
    borderRadius: 28,
  },
  deck: {
    borderRadius: 28,
    gap: 14,
    padding: 16,
  },
  screen: {
    flex: 1,
    gap: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  times: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  titleCap: {
    alignItems: 'center',
    borderRadius: 999,
    paddingVertical: 12,
  },
  transport: {
    borderRadius: 999,
    flexDirection: 'row',
    padding: 5,
  },
})
