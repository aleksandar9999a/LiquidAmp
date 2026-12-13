// React
import { StyleProp, StyleSheet, ViewStyle } from 'react-native'

// Modules
import { CoverView, H6View, MatchRange, MatchTextView, PressableView, SmallView, useTheme } from '@/core'


type AlbumTileViewProps = {
  artist: string
  onPress: (title: string) => void
  title: string
  uri?: string
  artistRanges?: readonly MatchRange[]
  titleRanges?: readonly MatchRange[]
  style?: StyleProp<ViewStyle>
}

export function AlbumTileView({ artist, artistRanges = [], onPress, style, title, titleRanges = [], uri }: AlbumTileViewProps) {
  const theme = useTheme()

  function handlePress() {
    onPress(title)
  }

  return (
    <PressableView
      accessibilityLabel={`${title}, ${artist}`}
      onPress={handlePress}
      style={[styles.tile, style]}
    >
      <CoverView
        seed={title}
        style={styles.cover}
        uri={uri}
      />

      <H6View numberOfLines={1} style={styles.title}>
        <MatchTextView ranges={titleRanges} text={title} />
      </H6View>

      <SmallView numberOfLines={1} style={{ color: theme.color.textSecondary }}>
        <MatchTextView ranges={artistRanges} text={artist} />
      </SmallView>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  cover: {
    aspectRatio: 1,
    borderRadius: 16,
    width: '100%',
  },
  tile: {
    width: 112,
  },
  title: {
    marginTop: 8,
  },
})
