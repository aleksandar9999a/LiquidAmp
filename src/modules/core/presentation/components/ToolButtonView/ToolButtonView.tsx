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


const minimumLabelScale = 0.65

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
          <LabelView
            adjustsFontSizeToFit
            minimumFontScale={minimumLabelScale}
            numberOfLines={1}
            style={[styles.label, { color: labelColor }]}
          >
            {label}
          </LabelView>
        </View>
      </GlassSurfaceView>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'center',
    paddingHorizontal: 6,
    paddingVertical: 7,
  },
  hit: {
    alignSelf: 'flex-start',
  },
  label: {
    textAlign: 'center',
  },
  surface: {
    borderRadius: 999,
  },
})
