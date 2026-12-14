// React
import { StyleSheet, View } from 'react-native'

// Modules
import { CircleButtonView, GlassSurfaceView, H2View, LabelView, LcdPanelView, LcdTextView, LedView, PrimaryButtonView, SmallView, primaryLabelColor, useTheme, SymbolIconView } from '@/core'
import { SpectrumBarsView, padTime, usePlaybackTime } from '@/player'

// UI
import { MosaicView } from '../MosaicView/MosaicView'

// Types
import { PlaylistProgress } from '../../../domain/types/playlistProgress/playlistProgress'


const primaryIconSize = 15
const shuffleIconSize = 17
const spectrumBarCount = 8
const spectrumWidth = 54
const spectrumHeight = 16
const percent = 100
const counterDigits = 2

const counter = (value: number) => {
  return `${value}`.padStart(counterDigits, '0')
}

type MosaicCover = {
  seed: string
  uri?: string
}

type PlaylistHeroViewProps = {
  covers: readonly MosaicCover[]
  eyebrow: string
  isFocused: boolean
  isPlaying: boolean
  meta: string
  name: string
  onShuffle: () => void
  onToggle: () => void
  pauseLabel: string
  playLabel: string
  progressAt: (position: number) => PlaylistProgress | undefined
  shuffleLabel: string
}

export function PlaylistHeroView({ covers, eyebrow, isFocused, isPlaying, meta, name, onShuffle, onToggle, pauseLabel, playLabel, progressAt, shuffleLabel }: PlaylistHeroViewProps) {
  const theme = useTheme()
  const playback = usePlaybackTime()
  const progress = progressAt(playback.position)

  if (!progress) {
    return null
  }

  const ratio = progress.total > 0 ? progress.elapsed / progress.total : 0
  const progressWidth = `${Math.min(1, Math.max(0, ratio)) * percent}%` as const
  const counterText = `${counter(progress.trackNumber)}/${counter(progress.trackCount)}`
  const timeText = `${padTime(progress.elapsed)}/${padTime(progress.total)}`

  return (
    <GlassSurfaceView style={styles.hero}>
      <View style={styles.top}>
        <MosaicView covers={covers} style={styles.mosaic} />

        <View style={styles.info}>
          <View style={styles.eyebrow}>
            <LedView active={isPlaying} />

            <LabelView style={{ color: theme.color.amber }}>{eyebrow}</LabelView>
          </View>

          <H2View numberOfLines={1} style={styles.name}>
            {name}
          </H2View>

          <SmallView numberOfLines={1} style={[styles.meta, { color: theme.color.textSecondary }]}>
            {meta}
          </SmallView>

          <View style={styles.actions}>
            <PrimaryButtonView
              icon={
                <SymbolIconView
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
                <SymbolIconView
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
        <LcdTextView>{counterText}</LcdTextView>

        <View style={styles.bar}>
          <View
            style={[
              styles.barFill,
              {
                backgroundColor: theme.color.lcd,
                shadowColor: theme.color.lcd,
                width: progressWidth,
              },
            ]}
          />
        </View>

        <LcdTextView>{timeText}</LcdTextView>

        <SpectrumBarsView
          barCount={spectrumBarCount}
          height={spectrumHeight}
          isActive={isPlaying}
          isFocused={isFocused}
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
  meta: {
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
