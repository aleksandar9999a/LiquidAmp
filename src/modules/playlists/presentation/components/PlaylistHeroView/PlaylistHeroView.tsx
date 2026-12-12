// React
import { StyleSheet, View } from 'react-native'

// UI
import { CircleButtonView, GlassSurfaceView, H2View, LabelView, LcdPanelView, LcdTextView, LedView, PrimaryButtonView, SmallView, primaryLabelColor, useTheme } from '@/core'
import { SpectrumBarsView } from '@/player'
import { MosaicView } from '../MosaicView/MosaicView'

// Third-Party Libs
import { SymbolView } from 'expo-symbols'


const primaryIconSize = 15
const shuffleIconSize = 17
const spectrumWidth = 54
const spectrumHeight = 16
const percent = 100

type PlaylistHeroViewProps = {
  counterText: string
  eyebrow: string
  isPlaying: boolean
  levels: number[]
  meta: string
  name: string
  onShuffle: () => void
  onToggle: () => void
  pauseLabel: string
  peaks: number[]
  playLabel: string
  progress: number
  seeds: readonly string[]
  shuffleLabel: string
  timeText: string
}

export function PlaylistHeroView({ counterText, eyebrow, isPlaying, levels, meta, name, onShuffle, onToggle, pauseLabel, peaks, playLabel, progress, seeds, shuffleLabel, timeText }: PlaylistHeroViewProps) {
  const theme = useTheme()
  const progressWidth = `${Math.min(1, Math.max(0, progress)) * percent}%` as const

  return (
    <GlassSurfaceView style={styles.hero}>
      <View style={styles.top}>
        <MosaicView seeds={seeds} style={styles.mosaic} />

        <View style={styles.info}>
          <View style={styles.eyebrow}>
            <LedView active={isPlaying} />

            <LabelView style={[styles.eyebrowText, { color: theme.color.amber }]}>{eyebrow}</LabelView>
          </View>

          <H2View numberOfLines={1} style={styles.name}>{name}</H2View>

          <SmallView numberOfLines={1} style={[styles.meta, { color: theme.color.textSecondary }]}>{meta}</SmallView>

          <View style={styles.actions}>
            <PrimaryButtonView
              icon={
                <SymbolView
                  name={isPlaying ? 'pause.fill' : 'play.fill'}
                  size={primaryIconSize}
                  tintColor={primaryLabelColor}
                />
              }
              label={isPlaying ? pauseLabel : playLabel}
              onPress={onToggle}
            />

            <CircleButtonView
              accessibilityLabel={shuffleLabel}
              icon={
                <SymbolView
                  name="shuffle"
                  size={shuffleIconSize}
                  tintColor={theme.color.text}
                />
              }
              onPress={onShuffle}
              size="compact"
            />
          </View>
        </View>
      </View>

      <LcdPanelView style={styles.lcd}>
        <LcdTextView style={styles.lcdText}>{counterText}</LcdTextView>

        <View style={styles.bar}>
          <View style={[styles.barFill, { backgroundColor: theme.color.lcd, shadowColor: theme.color.lcd, width: progressWidth }]} />
        </View>

        <LcdTextView style={styles.lcdText}>{timeText}</LcdTextView>

        <SpectrumBarsView
          height={spectrumHeight}
          levels={levels}
          peaks={peaks}
          size="mini"
          width={spectrumWidth}
        />
      </LcdPanelView>
    </GlassSurfaceView>
  )
}

const styles = StyleSheet.create({
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  bar: {
    backgroundColor: 'rgba(60, 255, 107, 0.15)',
    borderRadius: 2,
    flex: 1,
    height: 3,
  },
  barFill: {
    borderRadius: 2,
    bottom: 0,
    left: 0,
    position: 'absolute',
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 3,
    top: 0,
  },
  eyebrow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  eyebrowText: {
    fontSize: 10,
    textTransform: 'uppercase',
  },
  hero: {
    borderRadius: 28,
    marginBottom: 18,
    padding: 12,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
  },
  lcd: {
    alignItems: 'center',
    borderRadius: 12,
    flexDirection: 'row',
    gap: 10,
    height: 36,
    marginTop: 12,
    paddingHorizontal: 12,
  },
  lcdText: {
    fontSize: 11,
  },
  meta: {
    fontSize: 13,
    marginTop: 2,
  },
  mosaic: {
    height: 112,
    width: 112,
  },
  name: {
    marginTop: 6,
  },
  top: {
    flexDirection: 'row',
    gap: 14,
  },
})
