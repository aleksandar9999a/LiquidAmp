// React
import { StyleSheet, View } from 'react-native'

// UI
import { BlurredCoverView } from '../BlurredCoverView/BlurredCoverView'

// Assets
import playerGlow from '../../../../../../assets/images/walls/player-glow.png'

// Third-Party Libs
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'


const wallBase = '#0A0812'
const shadeColors = ['rgba(10, 8, 18, 0.15)', 'rgba(10, 8, 18, 0.35)', 'rgba(10, 8, 18, 0.85)'] as const
const shadeLocations = [0, 0.45, 0.85] as const

type ArtworkWallViewProps = {
  seed: string
  uri?: string
}

export function ArtworkWallView({ seed, uri }: ArtworkWallViewProps) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: wallBase }]}>
      <BlurredCoverView seed={seed} uri={uri} />

      <LinearGradient
        colors={shadeColors}
        locations={shadeLocations}
        style={StyleSheet.absoluteFill}
      />

      <Image
        contentFit="fill"
        source={playerGlow}
        style={StyleSheet.absoluteFill}
      />
    </View>
  )
}
