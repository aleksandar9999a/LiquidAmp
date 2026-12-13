// React
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// Modules
import { CoverView } from '@/core'


type MosaicViewProps = {
  seeds: readonly string[]
  style?: StyleProp<ViewStyle>
}

export function MosaicView({ seeds, style }: MosaicViewProps) {
  return (
    <View style={[styles.mosaic, style]}>
      {seeds.map((seed, index) => (
        <CoverView key={`${seed}-${index}`} seed={seed} style={styles.cell} />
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
