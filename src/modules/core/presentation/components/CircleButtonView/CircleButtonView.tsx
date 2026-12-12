// React
import { ReactNode } from 'react'
import { StyleProp, StyleSheet, ViewStyle } from 'react-native'

// UI
import { GlassSurfaceFill, GlassSurfaceView } from '../GlassSurfaceView/GlassSurfaceView'
import { PressableView } from '../PressableView/PressableView'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'


const diameterBySize = {
  bar: 44,
  collapsed: 54,
  compact: 36,
  media: 34,
  search: 62,
} as const

type CircleButtonSize = keyof typeof diameterBySize

type CircleButtonViewProps = {
  accessibilityLabel?: string
  glassMode?: GlassMode
  icon?: ReactNode
  onPress?: () => void
  size?: CircleButtonSize
  surface?: GlassSurfaceFill
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function CircleButtonView({ accessibilityLabel = '', glassMode, icon, disabled, onPress, size = 'bar', style, surface }: CircleButtonViewProps) {
  const diameter = diameterBySize[size]

  return (
    <PressableView
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={onPress}
      style={[styles.hit, style]}
    >
      <GlassSurfaceView
        glassMode={glassMode}
        interactive
        style={{
          alignItems: 'center',
          borderRadius: diameter / 2,
          height: diameter,
          justifyContent: 'center',
          width: diameter,
        }}
        surface={surface}
      >
        {icon}
      </GlassSurfaceView>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  hit: {
    alignSelf: 'flex-start',
  },
})
