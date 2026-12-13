// React
import { StyleSheet, View } from 'react-native'

// Modules
import { LcdTextView, MatchRange, MatchTextView, PressableView, useTheme } from '@/core'

// Third-Party Libs
import { SymbolView } from 'expo-symbols'


const currentIconSize = 11
const currentMarkColor = '#FFD27A'
const currentMarkFill = 'rgba(255, 176, 32, 0.28)'
const idleNumberColor = 'rgba(60, 255, 107, 0.45)'
const idleArtistColor = 'rgba(60, 255, 107, 0.5)'
const idleDurationColor = 'rgba(60, 255, 107, 0.75)'
const currentArtistColor = 'rgba(255, 255, 255, 0.7)'
const currentColor = '#FFFFFF'

type SongRowViewProps = {
  artist: string
  durationText: string
  hasDivider: boolean
  index: number
  isCurrent: boolean
  number: string
  onPress: (index: number) => void
  title: string
  artistRanges?: readonly MatchRange[]
  onLongPress?: (index: number) => void
  titleRanges?: readonly MatchRange[]
}

export function SongRowView({ artist, artistRanges = [], durationText, hasDivider, index, isCurrent, number, onLongPress, onPress, title, titleRanges = [] }: SongRowViewProps) {
  const theme = useTheme()
  const plainText = { textShadowColor: 'transparent' }
  const markColor = isCurrent ? currentMarkColor : undefined
  const markFill = isCurrent ? currentMarkFill : undefined

  function handlePress() {
    onPress(index)
  }

  function handleLongPress() {
    if (!onLongPress) {
      return
    }

    onLongPress(index)
  }

  return (
    <PressableView
      accessibilityLabel={`${title}, ${artist}`}
      onLongPress={handleLongPress}
      onPress={handlePress}
      selected={isCurrent}
      style={[
        styles.row,
        hasDivider && !isCurrent ? styles.divider : undefined,
        isCurrent ? { backgroundColor: theme.color.select } : undefined,
      ]}
    >
      <View style={styles.number}>
        {isCurrent
          ? (
            <SymbolView
              name="play.fill"
              size={currentIconSize}
              tintColor={currentColor}
            />
          )
          : (
            <LcdTextView style={[plainText, { color: idleNumberColor }]}>{number}</LcdTextView>
          )
        }
      </View>

      <View style={styles.titles}>
        <LcdTextView numberOfLines={1} style={isCurrent ? [plainText, { color: currentColor }] : undefined}>
          <MatchTextView
            markColor={markColor}
            markFill={markFill}
            ranges={titleRanges}
            text={title}
          />
        </LcdTextView>

        <LcdTextView numberOfLines={1} style={[plainText, { color: isCurrent ? currentArtistColor : idleArtistColor }]}>
          <MatchTextView
            markColor={markColor}
            markFill={markFill}
            ranges={artistRanges}
            text={artist}
          />
        </LcdTextView>
      </View>

      <LcdTextView style={[plainText, { color: isCurrent ? currentColor : idleDurationColor }]}>{durationText}</LcdTextView>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  divider: {
    borderTopColor: 'rgba(60, 255, 107, 0.06)',
    borderTopWidth: 1,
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
