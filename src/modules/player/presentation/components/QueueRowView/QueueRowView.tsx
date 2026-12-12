// React
import { StyleSheet, View } from 'react-native'

// UI
import { LcdTextView, PressableView, useTheme } from '@/core'

// Third-Party Libs
import { SymbolView } from 'expo-symbols'


const currentIconSize = 11
const idleNumberColor = 'rgba(60, 255, 107, 0.45)'
const idleArtistColor = 'rgba(60, 255, 107, 0.5)'
const idleDurationColor = 'rgba(60, 255, 107, 0.75)'
const currentArtistColor = 'rgba(255, 255, 255, 0.7)'
const currentColor = '#FFFFFF'

export type QueueRow = {
  key: string
  number: string
  title: string
  artist: string
  durationText: string
  isCurrent: boolean
}

type QueueRowViewProps = {
  index: number
  onPress: (index: number) => void
  row: QueueRow
  hasDivider?: boolean
}

export function QueueRowView({ hasDivider = false, index, onPress, row }: QueueRowViewProps) {
  const theme = useTheme()
  const plainText = { textShadowColor: 'transparent' }

  function handlePress() {
    onPress(index)
  }

  return (
    <PressableView
      accessibilityLabel={`${row.title}, ${row.artist}`}
      onPress={handlePress}
      selected={row.isCurrent}
      style={[
        styles.row,
        hasDivider && !row.isCurrent ? styles.divider : undefined,
        row.isCurrent ? { backgroundColor: theme.color.select } : undefined,
      ]}
    >
      <View style={styles.number}>
        {row.isCurrent
          ? (
            <SymbolView
              name="play.fill"
              size={currentIconSize}
              tintColor={currentColor}
            />
          )
          : (
            <LcdTextView style={[styles.numberText, plainText, { color: idleNumberColor }]}>{row.number}</LcdTextView>
          )
        }
      </View>

      <View style={styles.titles}>
        <LcdTextView numberOfLines={1} style={[styles.title, row.isCurrent ? [plainText, { color: currentColor }] : undefined]}>
          {row.title}
        </LcdTextView>

        <LcdTextView numberOfLines={1} style={[styles.artist, plainText, { color: row.isCurrent ? currentArtistColor : idleArtistColor }]}>
          {row.artist}
        </LcdTextView>
      </View>

      <LcdTextView style={[styles.duration, plainText, { color: row.isCurrent ? currentColor : idleDurationColor }]}>
        {row.durationText}
      </LcdTextView>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  artist: {
    fontSize: 11,
    fontWeight: '500',
  },
  divider: {
    borderTopColor: 'rgba(60, 255, 107, 0.06)',
    borderTopWidth: 1,
  },
  duration: {
    fontSize: 12,
    fontWeight: '500',
  },
  number: {
    width: 18,
  },
  numberText: {
    fontSize: 11,
    fontWeight: '500',
  },
  row: {
    alignItems: 'center',
    borderRadius: 10,
    flexDirection: 'row',
    gap: 10,
    height: 46,
    paddingHorizontal: 10,
  },
  title: {
    fontSize: 13,
  },
  titles: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
})
