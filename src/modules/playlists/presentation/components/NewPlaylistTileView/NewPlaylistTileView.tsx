// React
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// Modules
import { GlassSurfaceView, H5View, PressableView, SmallView, useTheme } from '@/core'

// Third-Party Libs
import { SymbolView } from 'expo-symbols'


const plusIconSize = 22

type NewPlaylistTileViewProps = {
  onPress: () => void
  subtitle: string
  title: string
  style?: StyleProp<ViewStyle>
}

export function NewPlaylistTileView({ onPress, style, subtitle, title }: NewPlaylistTileViewProps) {
  const theme = useTheme()

  return (
    <PressableView
      accessibilityLabel={title}
      onPress={onPress}
      style={[styles.hit, style]}
    >
      <GlassSurfaceView style={styles.tile}>
        <View style={[styles.plus, { borderColor: theme.color.amberGlow }]}>
          <SymbolView
            name="plus"
            size={plusIconSize}
            tintColor={theme.color.amber}
          />
        </View>

        <H5View>{title}</H5View>

        <SmallView style={[styles.subtitle, { color: theme.color.textSecondary }]}>{subtitle}</SmallView>
      </GlassSurfaceView>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  hit: {
    aspectRatio: 1,
  },
  plus: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 176, 32, 0.14)',
    borderRadius: 26,
    borderWidth: 1,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  subtitle: {
    marginTop: -6,
    paddingHorizontal: 12,
    textAlign: 'center',
  },
  tile: {
    alignItems: 'center',
    borderRadius: 24,
    flex: 1,
    gap: 10,
    justifyContent: 'center',
  },
})
