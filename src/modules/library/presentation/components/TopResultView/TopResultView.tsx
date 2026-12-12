// React
import { StyleSheet, View } from 'react-native'

// UI
import { CircleButtonView, CoverView, GlassSurfaceView, H3View, MatchRange, MatchTextView, SmallView, useTheme } from '@/core'

// Third-Party Libs
import { SymbolView } from 'expo-symbols'


const playIconSize = 18

type TopResultViewProps = {
  isRound: boolean
  meta: string
  onPlay: () => void
  playLabel: string
  seed: string
  title: string
  titleRanges: readonly MatchRange[]
}

export function TopResultView({ isRound, meta, onPlay, playLabel, seed, title, titleRanges }: TopResultViewProps) {
  const theme = useTheme()

  return (
    <GlassSurfaceView style={styles.card}>
      <CoverView seed={seed} style={[styles.avatar, isRound ? styles.round : undefined]} />

      <View style={styles.info}>
        <H3View numberOfLines={1}>
          <MatchTextView ranges={titleRanges} text={title} />
        </H3View>

        <SmallView numberOfLines={1} style={[styles.meta, { color: theme.color.textSecondary }]}>{meta}</SmallView>
      </View>

      <CircleButtonView
        accessibilityLabel={playLabel}
        icon={
          <SymbolView
            name="play.fill"
            size={playIconSize}
            tintColor={theme.color.amber}
          />
        }
        onPress={onPlay}
      />
    </GlassSurfaceView>
  )
}

const styles = StyleSheet.create({
  avatar: {
    borderRadius: 14,
    height: 64,
    width: 64,
  },
  card: {
    alignItems: 'center',
    borderRadius: 26,
    flexDirection: 'row',
    gap: 14,
    marginBottom: 18,
    padding: 12,
  },
  info: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  meta: {
    fontSize: 13,
  },
  round: {
    borderRadius: 32,
  },
})
