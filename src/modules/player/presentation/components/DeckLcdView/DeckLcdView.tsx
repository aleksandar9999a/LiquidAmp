// React
import { StyleSheet, View } from 'react-native'

// UI
import { LcdPanelView, LcdTextView, MarqueeView, PressableView, SevenSegmentView, useTheme } from '@/core'
import { SpectrumBarsView } from '../SpectrumBarsView/SpectrumBarsView'

// Third-Party Libs
import { SymbolView } from 'expo-symbols'


const digitHeight = 34
const stateIconSize = 11
const spectrumWidth = 146
const spectrumHeight = 48
const bitrateUnit = 'kbps'
const sampleRateUnit = 'kHz'

export type DeckStateIcon = 'play.fill' | 'pause.fill' | 'stop.fill'

type DeckLcdViewProps = {
  bitrateText: string
  bookmarkText: string
  isScrolling: boolean
  isStereo: boolean
  levels: number[]
  marqueeText: string
  monoLabel: string
  onTimePress: () => void
  peaks: number[]
  sampleRateText: string
  stateIcon: DeckStateIcon
  stereoLabel: string
  timeLabel: string
  timeText: string
  trackText: string
}

export function DeckLcdView({ bitrateText, bookmarkText, isScrolling, isStereo, levels, marqueeText, monoLabel, onTimePress, peaks, sampleRateText, stateIcon, stereoLabel, timeLabel, timeText, trackText }: DeckLcdViewProps) {
  const theme = useTheme()
  const litIndicator = [styles.indicator, { color: theme.color.lcd }]
  const faintIndicator = [styles.indicator, { color: theme.color.lcdFaint, textShadowColor: 'transparent' }]

  return (
    <LcdPanelView style={styles.lcd}>
      <View style={styles.left}>
        <PressableView
          accessibilityLabel={timeLabel}
          onPress={onTimePress}
          style={styles.time}
        >
          <View style={[styles.stateIcon, { shadowColor: theme.color.lcd }]}>
            <SymbolView
              name={stateIcon}
              size={stateIconSize}
              tintColor={theme.color.lcd}
            />
          </View>

          <SevenSegmentView height={digitHeight} text={timeText} />
        </PressableView>

        <SpectrumBarsView
          height={spectrumHeight}
          levels={levels}
          peaks={peaks}
          width={spectrumWidth}
        />
      </View>

      <View style={styles.right}>
        <MarqueeView
          active={isScrolling}
          text={marqueeText}
          textStyle={styles.marquee}
        />

        <View style={styles.row}>
          <View style={styles.metaBox}>
            <LcdTextView style={styles.metaValue}>{bitrateText}</LcdTextView>

            <LcdTextView style={[styles.metaUnit, { color: theme.color.lcdDim }]}>{bitrateUnit}</LcdTextView>
          </View>

          <View style={styles.metaBox}>
            <LcdTextView style={styles.metaValue}>{sampleRateText}</LcdTextView>

            <LcdTextView style={[styles.metaUnit, { color: theme.color.lcdDim }]}>{sampleRateUnit}</LcdTextView>
          </View>
        </View>

        <View style={styles.row}>
          <LcdTextView style={isStereo ? faintIndicator : litIndicator}>{monoLabel}</LcdTextView>

          <LcdTextView style={isStereo ? litIndicator : faintIndicator}>{stereoLabel}</LcdTextView>
        </View>

        <View style={styles.row}>
          <LcdTextView style={litIndicator}>{trackText}</LcdTextView>

          <LcdTextView glowColor={theme.color.amberGlow} style={[styles.indicator, { color: theme.color.amber }]}>
            {bookmarkText}
          </LcdTextView>
        </View>
      </View>
    </LcdPanelView>
  )
}

const styles = StyleSheet.create({
  indicator: {
    fontSize: 10,
    fontWeight: '500',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  lcd: {
    flexDirection: 'row',
    gap: 12,
    height: 124,
    paddingBottom: 10,
    paddingHorizontal: 12,
    paddingTop: 11,
  },
  left: {
    justifyContent: 'space-between',
    width: 146,
  },
  marquee: {
    fontSize: 12,
    letterSpacing: 0.48,
    lineHeight: 18,
  },
  metaBox: {
    alignItems: 'baseline',
    backgroundColor: 'rgba(60, 255, 107, 0.06)',
    borderColor: 'rgba(60, 255, 107, 0.15)',
    borderRadius: 6,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  metaUnit: {
    fontSize: 10,
    fontWeight: '500',
    textShadowColor: 'transparent',
  },
  metaValue: {
    fontSize: 12,
  },
  right: {
    flex: 1,
    gap: 7,
    minWidth: 0,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  stateIcon: {
    paddingTop: 3,
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 0.7,
    shadowRadius: 3,
  },
  time: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 7,
  },
})
