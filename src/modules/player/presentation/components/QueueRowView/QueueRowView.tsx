// React
import { StyleSheet, View } from 'react-native'

// Modules
import { LcdTextView, PressableView, useTheme } from '@/core'

// Third-Party Libs
import { SymbolView } from 'expo-symbols'


const currentIconSize = 11
const checkIconSize = 16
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
  isSelected?: boolean
}

type QueueRowViewProps = {
  index: number
  onPress: (index: number) => void
  row: QueueRow
  disabled?: boolean
  hasDivider?: boolean
}

export function QueueRowView({ disabled, hasDivider = false, index, onPress, row }: QueueRowViewProps) {
  const theme = useTheme()
  const plainText = { textShadowColor: 'transparent' }

  function handlePress() {
    onPress(index)
  }

  return (
    <PressableView
      accessibilityLabel={`${row.title}, ${row.artist}`}
      disabled={disabled}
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
            <LcdTextView style={[plainText, { color: idleNumberColor }]}>{row.number}</LcdTextView>
          )
        }
      </View>

      <View style={styles.titles}>
        <LcdTextView numberOfLines={1} style={row.isCurrent ? [plainText, { color: currentColor }] : undefined}>
          {row.title}
        </LcdTextView>

        <LcdTextView numberOfLines={1} style={[plainText, { color: row.isCurrent ? currentArtistColor : idleArtistColor }]}>
          {row.artist}
        </LcdTextView>
      </View>

      <LcdTextView style={[plainText, { color: row.isCurrent ? currentColor : idleDurationColor }]}>
        {row.durationText}
      </LcdTextView>

      {row.isSelected
        ? (
          <SymbolView
            name="checkmark"
            size={checkIconSize}
            tintColor={theme.color.amber}
          />
        )
        : (
          <View style={styles.mark} />
        )
      }
    </PressableView>
  )
}

const styles = StyleSheet.create({
  divider: {
    borderTopColor: 'rgba(60, 255, 107, 0.06)',
    borderTopWidth: 1,
  },
  mark: {
    width: 16,
  },
  number: {
    width: 18,
  },
  row: {
    alignItems: 'center',
    borderRadius: 10,
    flexDirection: 'row',
    gap: 10,
    height: 46,
    paddingHorizontal: 10,
  },
  titles: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
})
