// React
import { StyleSheet } from 'react-native'

// Modules
import { GlassSurfaceView, H5View, LcdPanelView, PressableView, SevenSegmentView, SmallView, useTheme } from '@/core'
import { MosaicView } from '../MosaicView/MosaicView'

// Third-Party Libs
import { Href, Link } from 'expo-router'


const digitHeight = 13

type MosaicCover = {
  seed: string
  uri?: string
}

type MixtapeTileViewProps = {
  covers: readonly MosaicCover[]
  href: Href
  meta: string
  name: string
  timeText: string
}

export function MixtapeTileView({ covers, href, meta, name, timeText }: MixtapeTileViewProps) {
  const theme = useTheme()

  return (
    <Link asChild href={href}>
      <PressableView accessibilityLabel={`${name}, ${meta}`} style={styles.tile}>
        <MosaicView covers={covers} style={styles.mosaic} />

        <LcdPanelView style={styles.time}>
          <SevenSegmentView height={digitHeight} text={timeText} />
        </LcdPanelView>

        <GlassSurfaceView style={styles.info}>
          <H5View numberOfLines={1}>{name}</H5View>

          <SmallView numberOfLines={1} style={{ color: theme.color.textSecondary }}>{meta}</SmallView>
        </GlassSurfaceView>
      </PressableView>
    </Link>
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
