// React
import { Pressable, StyleSheet } from 'react-native'

// Modules
import { CoverView, coverSeedOf, useLocalization } from '@/core'

// Third-Party Libs
import { useRouter } from 'expo-router'

// Hooks
import { usePlayer } from '../../hooks/usePlayer/usePlayer'


const emptyCoverSeed = 'liquidamp'

export function CoverScreen() {
  const localization = useLocalization()
  const router = useRouter()
  const player = usePlayer()
  const track = player.track
  const seed = track ? coverSeedOf(track) : emptyCoverSeed

  function handleClose() {
    router.back()
  }

  return (
    <Pressable
      accessibilityLabel={localization.dict.fullScreen}
      onPress={handleClose}
      style={styles.screen}
    >
      <CoverView
        seed={seed}
        style={styles.cover}
        uri={track?.artworkUri}
      />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  cover: {
    ...StyleSheet.absoluteFill,
    borderRadius: 0,
  },
  screen: {
    backgroundColor: '#000000',
    flex: 1,
  },
})
