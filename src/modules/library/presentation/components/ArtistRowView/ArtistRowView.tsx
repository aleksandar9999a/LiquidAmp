// React
import { StyleSheet, View } from 'react-native'

// Modules
import { CoverView, H5View, MatchRange, MatchTextView, PressableView, SmallView, useTheme } from '@/core'

// Third-Party Libs
import { SymbolView } from 'expo-symbols'


const playIconSize = 14

type ArtistRowViewProps = {
  coverSeed: string
  hasDivider: boolean
  meta: string
  name: string
  onPress: (name: string) => void
  nameRanges?: readonly MatchRange[]
  uri?: string
}

export function ArtistRowView({ coverSeed, hasDivider, meta, name, nameRanges = [], onPress, uri }: ArtistRowViewProps) {
  const theme = useTheme()

  function handlePress() {
    onPress(name)
  }

  return (
    <PressableView
      accessibilityLabel={name}
      onPress={handlePress}
      style={[styles.row, hasDivider ? styles.divider : undefined]}
    >
      <CoverView
        seed={coverSeed}
        style={styles.avatar}
        uri={uri}
      />

      <View style={styles.info}>
        <H5View numberOfLines={1}>
          <MatchTextView ranges={nameRanges} text={name} />
        </H5View>

        <SmallView numberOfLines={1} style={{ color: theme.color.textSecondary }}>{meta}</SmallView>
      </View>

      <SymbolView
        name="play.fill"
        size={playIconSize}
        tintColor={theme.color.amber}
      />
    </PressableView>
  )
}

const styles = StyleSheet.create({
  avatar: {
    borderRadius: 24,
    height: 48,
    width: 48,
  },
  divider: {
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    borderTopWidth: 1,
  },
  info: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    height: 64,
    paddingHorizontal: 10,
  },
})
