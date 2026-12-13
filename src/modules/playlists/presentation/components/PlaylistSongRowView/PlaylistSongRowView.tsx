// React
import { StyleSheet, View } from 'react-native'

// Modules
import { LcdTextView, PressableView, useTheme } from '@/core'

// Third-Party Libs
import { SymbolView } from 'expo-symbols'


const checkIconSize = 16
const idleArtistColor = 'rgba(60, 255, 107, 0.5)'

type PlaylistSongRowViewProps = {
  artist: string
  hasDivider: boolean
  index: number
  onPress: (index: number) => void
  selected: boolean
  title: string
}

export function PlaylistSongRowView({ artist, hasDivider, index, onPress, selected, title }: PlaylistSongRowViewProps) {
  const theme = useTheme()
  const plainText = { textShadowColor: 'transparent' }

  function handlePress() {
    onPress(index)
  }

  return (
    <PressableView
      accessibilityLabel={`${title}, ${artist}`}
      onPress={handlePress}
      selected={selected}
      style={[
        styles.row,
        hasDivider && !selected ? styles.divider : undefined,
        selected ? { backgroundColor: theme.color.select } : undefined,
      ]}
    >
      <View style={styles.titles}>
        <LcdTextView numberOfLines={1}>{title}</LcdTextView>

        <LcdTextView numberOfLines={1} style={[plainText, { color: idleArtistColor }]}>{artist}</LcdTextView>
      </View>

      {selected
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
