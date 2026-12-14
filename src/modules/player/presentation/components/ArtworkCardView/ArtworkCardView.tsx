// React
import { StyleSheet, View } from 'react-native'

// Modules
import { BlurredCoverView, CircleButtonView, CoverView, GlassSurfaceView, LabelView, SwapKind, SwapView, useTheme, SymbolIconView } from '@/core'

// Third-Party Libs
import { useRouter } from 'expo-router'


const expandIconSize = 15

type ArtworkCardViewProps = {
  expandLabel: string
  seed: string
  tag: string
  swapKind?: SwapKind
  uri?: string
}

export function ArtworkCardView({ expandLabel, seed, swapKind = SwapKind.Fade, tag, uri }: ArtworkCardViewProps) {
  const theme = useTheme()
  const router = useRouter()

  function handleExpand() {
    router.push('/cover')
  }

  return (
    <GlassSurfaceView style={styles.card}>
      <View style={styles.media}>
        <BlurredCoverView seed={seed} uri={uri} />

        <SwapView
          kind={swapKind}
          style={styles.artShadow}
          swapKey={uri ?? seed}
        >
          <CoverView
            seed={seed}
            style={styles.art}
            uri={uri}
          />
        </SwapView>

        <GlassSurfaceView style={styles.tag}>
          <LabelView numberOfLines={1}>{tag}</LabelView>
        </GlassSurfaceView>

        <CircleButtonView
          accessibilityLabel={expandLabel}
          icon={
            <SymbolIconView
              name="arrow.up.left.and.arrow.down.right"
              size={expandIconSize}
              tintColor={theme.color.text}
            />
          }
          onPress={handleExpand}
          size="media"
          style={styles.expand}
        />
      </View>
    </GlassSurfaceView>
  )
}

const styles = StyleSheet.create({
  art: {
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
  },
  artShadow: {
    aspectRatio: 1,
    height: '100%',
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0)',
    shadowColor: '#000000',
    shadowOffset: {
      height: 14,
      width: 0,
    },
    shadowOpacity: 0.5,
    shadowRadius: 15,
  },
  card: {
    borderRadius: 32,
    flex: 1,
    padding: 6,
  },
  expand: {
    position: 'absolute',
    right: 10,
    top: 10,
  },
  media: {
    alignItems: 'center',
    backgroundColor: '#000000',
    borderRadius: 26,
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
    padding: 14,
  },
  tag: {
    borderRadius: 13,
    bottom: 10,
    height: 26,
    justifyContent: 'center',
    left: 10,
    maxWidth: '70%',
    paddingHorizontal: 10,
    position: 'absolute',
  },
})
