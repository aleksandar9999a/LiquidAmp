// React
import { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'


type TopBarViewProps = {
  children?: ReactNode
}

export function TopBarView({ children }: TopBarViewProps) {
  return <View style={styles.bar}>{children}</View>
}

const styles = StyleSheet.create({
  bar: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 4,
  },
})
