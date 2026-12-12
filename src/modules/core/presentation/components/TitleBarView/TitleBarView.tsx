// React
import { ReactNode } from 'react'
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// UI
import { GlassSurfaceView } from '../GlassSurfaceView/GlassSurfaceView'
import { GripView } from '../GripView/GripView'
import { LabelView } from '../LabelView/LabelView'


type TitleBarViewProps = {
  label: string
  icon?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function TitleBarView({ icon, label, style }: TitleBarViewProps) {
  return (
    <GlassSurfaceView style={[styles.capsule, style]}>
      <GripView />

      <View style={styles.word}>
        {icon}

        <LabelView numberOfLines={1} style={styles.label}>
          {label}
        </LabelView>
      </View>

      <GripView />
    </GlassSurfaceView>
  )
}

const styles = StyleSheet.create({
  capsule: {
    alignItems: 'center',
    borderRadius: 22,
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    height: 44,
    paddingHorizontal: 18,
  },
  label: {
    fontSize: 12,
    letterSpacing: 3.6,
    paddingLeft: 3.6,
    textTransform: 'uppercase',
  },
  word: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
  },
})
