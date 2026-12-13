// React
import { StyleSheet, View } from 'react-native'

// Types
import { WallName } from '../../../domain/types/wallName/wallName'

// Third-Party Libs
import { Image } from 'expo-image'

// Hooks
import { useWall } from './useWall'


type WallViewProps = {
  name: WallName
}

export function WallView({ name }: WallViewProps) {
  const wall = useWall(name)

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: wall.base }]}>
      <Image
        contentFit="fill"
        source={wall.source}
        style={StyleSheet.absoluteFill}
      />
    </View>
  )
}
