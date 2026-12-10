// React
import { ReactNode } from 'react'
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// UI
import { FadeFillView } from '../FadeFillView/FadeFillView'
import { GlassSurfaceFill, GlassSurfaceView } from '../GlassSurfaceView/GlassSurfaceView'
import { H5View } from '../H5View/H5View'
import { PressableView } from '../PressableView/PressableView'

// Hooks
import { useTheme } from '../../../hooks/useTheme/useTheme'


const paddingBySize = {
  filter: 6,
  large: 12,
  regular: 8,
  scope: 7,
} as const

type GlassPillSize = keyof typeof paddingBySize

type GlassPillViewProps = {
  color?: string
  glassMode?: string
  label?: string
  onPress?: () => void
  selectedColor?: string
  size?: GlassPillSize
  surface?: GlassSurfaceFill
  icon?: ReactNode
  disabled?: boolean
  active?: boolean
  style?: StyleProp<ViewStyle>
}

export function GlassPillView({ color, glassMode, icon, disabled, active, label = '', onPress, selectedColor, size = 'regular', style, surface }: GlassPillViewProps) {
  const theme = useTheme()
  const isSelected = active === true
  const labelColor = isSelected ? (selectedColor ?? theme.color.text) : (color ?? theme.color.textSecondary)

  return (
    <PressableView
      accessibilityLabel={label}
      disabled={disabled}
      selected={isSelected}
      onPress={onPress}
      style={[styles.hit, style]}
    >
      <GlassSurfaceView
        glassMode={glassMode}
        interactive
        style={styles.surface}
        surface={surface}
      >
        <FadeFillView color="rgba(255, 255, 255, 0.22)" isVisible={isSelected} />

        <View style={[styles.content, { paddingVertical: paddingBySize[size] }]}>
          {icon}

          <H5View style={{ color: labelColor }}>
            {label}
          </H5View>
        </View>
      </GlassSurfaceView>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
    justifyContent: 'center',
    paddingHorizontal: 16,
    zIndex: 1,
  },
  hit: {
    alignSelf: 'flex-start',
  },
  surface: {
    borderRadius: 999,
  },
})
