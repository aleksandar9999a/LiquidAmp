// React
import { StyleSheet, View } from 'react-native'

// Third-Party Libs
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'


const scrimColors = ['rgba(6, 6, 10, 0)', 'rgba(6, 6, 10, 0.72)', 'rgba(6, 6, 10, 0.94)'] as const
const scrimLocations = [0, 0.5, 1] as const

export function BottomScrimView() {
  return (
    <SafeAreaView edges={['bottom']} pointerEvents="none" style={styles.dock}>
      <LinearGradient
        colors={scrimColors}
        locations={scrimLocations}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.lead} />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  dock: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  lead: {
    height: 20,
  },
})
