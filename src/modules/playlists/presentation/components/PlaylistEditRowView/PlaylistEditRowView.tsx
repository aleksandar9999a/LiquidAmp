// React
import { StyleSheet, View } from 'react-native'

// Modules
import { IconButtonView, LcdTextView, useTheme } from '@/core'

// Third-Party Libs
import { SymbolView } from 'expo-symbols'


const iconSize = 16
const idleArtistColor = 'rgba(60, 255, 107, 0.5)'

type PlaylistEditRowViewProps = {
  artist: string
  hasDivider: boolean
  index: number
  isFirst: boolean
  isLast: boolean
  moveDownLabel: string
  moveUpLabel: string
  onMoveDown: (index: number) => void
  onMoveUp: (index: number) => void
  onRemove: (index: number) => void
  removeLabel: string
  title: string
}

export function PlaylistEditRowView({ artist, hasDivider, index, isFirst, isLast, moveDownLabel, moveUpLabel, onMoveDown, onMoveUp, onRemove, removeLabel, title }: PlaylistEditRowViewProps) {
  const theme = useTheme()
  const plainText = { textShadowColor: 'transparent' }
  const moveUpColor = isFirst ? theme.color.textTertiary : theme.color.text
  const moveDownColor = isLast ? theme.color.textTertiary : theme.color.text

  function handleMoveUp() {
    onMoveUp(index)
  }

  function handleMoveDown() {
    onMoveDown(index)
  }

  function handleRemove() {
    onRemove(index)
  }

  return (
    <View style={[styles.row, hasDivider ? styles.divider : undefined]}>
      <View style={styles.titles}>
        <LcdTextView numberOfLines={1}>{title}</LcdTextView>

        <LcdTextView numberOfLines={1} style={[plainText, { color: idleArtistColor }]}>{artist}</LcdTextView>
      </View>

      <IconButtonView
        accessibilityLabel={moveUpLabel}
        disabled={isFirst}
        icon={
          <SymbolView
            name="chevron.up"
            size={iconSize}
            tintColor={moveUpColor}
          />
        }
        onPress={handleMoveUp}
      />

      <IconButtonView
        accessibilityLabel={moveDownLabel}
        disabled={isLast}
        icon={
          <SymbolView
            name="chevron.down"
            size={iconSize}
            tintColor={moveDownColor}
          />
        }
        onPress={handleMoveDown}
      />

      <IconButtonView
        accessibilityLabel={removeLabel}
        icon={
          <SymbolView
            name="xmark"
            size={iconSize}
            tintColor={theme.color.text}
          />
        }
        onPress={handleRemove}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  divider: {
    borderTopColor: 'rgba(60, 255, 107, 0.06)',
    borderTopWidth: 1,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    height: 46,
    paddingHorizontal: 10,
  },
  titles: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
})
