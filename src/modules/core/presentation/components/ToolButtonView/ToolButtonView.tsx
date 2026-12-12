// React
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// UI
import { GlassSurfaceFill, GlassSurfaceView } from '../GlassSurfaceView/GlassSurfaceView'
import { LabelView } from '../LabelView/LabelView'
import { PressableView } from '../PressableView/PressableView'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type ToolButtonViewProps = {
  color?: string
  glassMode?: GlassMode
  label?: string
  onPress?: () => void
  surface?: GlassSurfaceFill
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function ToolButtonView({ color, glassMode, disabled, label = '', onPress, style, surface }: ToolButtonViewProps) {
  const theme = useTheme()
  const labelColor = color ?? theme.color.textSecondary

  return (
    <PressableView
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[styles.hit, style]}
    >
      <GlassSurfaceView
        glassMode={glassMode}
        interactive
        style={styles.surface}
        surface={surface}
      >
        <View style={styles.content}>
          <LabelView numberOfLines={1} style={[styles.label, { color: labelColor }]}>
            {label}
          </LabelView>
        </View>
      </GlassSurfaceView>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  hit: {
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  surface: {
    borderRadius: 999,
  },
})
