// React
import { StyleProp, StyleSheet, ViewStyle } from 'react-native'

// UI
import { GlassSurfaceView, H5View, LcdPanelView, PressableView, SevenSegmentView, SmallView, useTheme } from '@/core'
import { MosaicView } from '../MosaicView/MosaicView'


const digitHeight = 13

type MixtapeTileViewProps = {
  id: string
  meta: string
  name: string
  onPress: (id: string) => void
  seeds: readonly string[]
  timeText: string
  style?: StyleProp<ViewStyle>
}

export function MixtapeTileView({ id, meta, name, onPress, seeds, style, timeText }: MixtapeTileViewProps) {
  const theme = useTheme()

  function handlePress() {
    onPress(id)
  }

  return (
    <PressableView
      accessibilityLabel={`${name}, ${meta}`}
      onPress={handlePress}
      style={[styles.tile, style]}
    >
      <MosaicView seeds={seeds} style={styles.mosaic} />

      <LcdPanelView style={styles.time}>
        <SevenSegmentView height={digitHeight} text={timeText} />
      </LcdPanelView>

      <GlassSurfaceView style={styles.info}>
        <H5View numberOfLines={1}>{name}</H5View>

        <SmallView numberOfLines={1} style={[styles.meta, { color: theme.color.textSecondary }]}>{meta}</SmallView>
      </GlassSurfaceView>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  info: {
    borderRadius: 18,
    bottom: 6,
    left: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    position: 'absolute',
    right: 6,
  },
  meta: {
    fontSize: 11.5,
  },
  mosaic: {
    borderRadius: 0,
    height: '100%',
    width: '100%',
  },
  tile: {
    aspectRatio: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  time: {
    borderRadius: 8,
    left: 9,
    paddingHorizontal: 7,
    paddingVertical: 5,
    position: 'absolute',
    top: 9,
  },
})
