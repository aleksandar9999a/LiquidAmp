// React
import { useState } from 'react'
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// Third-Party Libs
import { Image } from 'expo-image'

// Hooks
import { useCoverArt } from './useCoverArt'


type CoverViewProps = {
  seed: string
  style?: StyleProp<ViewStyle>
  uri?: string
}

export function CoverView({ seed, style, uri }: CoverViewProps) {
  const art = useCoverArt(seed)
  const [failedUri, setFailedUri] = useState('')
  const isPhoto = Boolean(uri) && uri !== failedUri

  function handleImageError() {
    if (uri) {
      setFailedUri(uri)
    }
  }

  return (
    <View style={[styles.cover, style]}>
      <Image
        contentFit={isPhoto ? 'cover' : 'fill'}
        onError={handleImageError}
        source={isPhoto && uri ? uri : art.source}
        style={styles.image}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  cover: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  image: {
    height: '100%',
    width: '100%',
  },
})
