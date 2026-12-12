// React
import { StyleSheet, View } from 'react-native'

// UI
import { CoverView, H5View, PressableView, SmallView, SpanView, useTheme } from '@/core'
import { SpectrumBarsView } from '@/player'


const spectrumWidth = 22
const spectrumHeight = 20
const currentSubtleColor = 'rgba(255, 255, 255, 0.75)'

type PlaylistTrackRowViewProps = {
  artist: string
  durationText: string
  hasDivider: boolean
  index: number
  isCurrent: boolean
  levels: number[]
  onPress: (index: number) => void
  peaks: number[]
  seed: string
  title: string
}

export function PlaylistTrackRowView({ artist, durationText, hasDivider, index, isCurrent, levels, onPress, peaks, seed, title }: PlaylistTrackRowViewProps) {
  const theme = useTheme()
  const subtleColor = isCurrent ? currentSubtleColor : theme.color.textSecondary

  function handlePress() {
    onPress(index)
  }

  return (
    <PressableView
      accessibilityLabel={`${title}, ${artist}`}
      onPress={handlePress}
      selected={isCurrent}
      style={[
        styles.row,
        hasDivider && !isCurrent ? styles.divider : undefined,
        isCurrent ? { backgroundColor: theme.color.select } : undefined,
      ]}
    >
      <View style={styles.cover}>
        <CoverView seed={seed} style={styles.art} />

        {isCurrent
          ? (
            <View style={styles.shade}>
              <SpectrumBarsView
                height={spectrumHeight}
                levels={levels}
                peaks={peaks}
                size="mini"
                width={spectrumWidth}
              />
            </View>
          )
          : null
        }
      </View>

      <View style={styles.info}>
        <H5View numberOfLines={1} style={styles.title}>{title}</H5View>

        <SmallView numberOfLines={1} style={{ color: subtleColor }}>{artist}</SmallView>
      </View>

      <SpanView style={[styles.duration, { color: subtleColor }]}>{durationText}</SpanView>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  art: {
    borderRadius: 0,
    height: '100%',
    width: '100%',
  },
  cover: {
    borderRadius: 9,
    height: 40,
    overflow: 'hidden',
    width: 40,
  },
  divider: {
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    borderTopWidth: 1,
  },
  duration: {
    fontSize: 12,
    fontWeight: '500',
  },
  info: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  row: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'row',
    gap: 12,
    height: 56,
    paddingHorizontal: 10,
  },
  shade: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  title: {
    fontSize: 14.5,
  },
})
