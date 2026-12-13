// React
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// Modules
import { CoverView } from '@/core'


type MosaicCover = {
  seed: string
  uri?: string
}

type MosaicViewProps = {
  covers: readonly MosaicCover[]
  style?: StyleProp<ViewStyle>
}

export function MosaicView({ covers, style }: MosaicViewProps) {
  return (
    <View style={[styles.mosaic, style]}>
      {covers.map((cover, index) => (
        <CoverView
          key={`${cover.seed}-${index}`}
          seed={cover.seed}
          style={styles.cell}
          uri={cover.uri}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  cell: {
    borderRadius: 0,
    height: '50%',
    width: '50%',
  },
  mosaic: {
    borderRadius: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    overflow: 'hidden',
  },
})
