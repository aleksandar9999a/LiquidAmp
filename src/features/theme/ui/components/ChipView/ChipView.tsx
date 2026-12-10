// React
import { ReactNode } from 'react'
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// UI
import { GlassSurfaceFill, GlassSurfaceView } from '../GlassSurfaceView/GlassSurfaceView'
import { LabelView } from '../LabelView/LabelView'
import { PressableView } from '../PressableView/PressableView'

// Hooks
import { useTheme } from '../../../hooks/useTheme/useTheme'


type ChipViewProps = {
  color?: string
  glassMode?: string
  label?: string
  ledColor?: string
  ledFaintColor?: string
  markedColor?: string
  onPress?: () => void
  selectedColor?: string
  surface?: GlassSurfaceFill
  icon?: ReactNode
  disabled?: boolean
  marked?: boolean
  active?: boolean
  style?: StyleProp<ViewStyle>
}

export function ChipView({ color, glassMode, icon, disabled, marked, active, label = '', ledColor, ledFaintColor, markedColor, onPress, selectedColor, style, surface }: ChipViewProps) {
  const theme = useTheme()
  const isSelected = active === true
  const isAmber = marked === true
  const idleColor = color ?? theme.color.textSecondary
  const activeColor = selectedColor ?? theme.color.text
  const markColor = markedColor ?? theme.color.amber
  const led = ledColor ?? theme.color.lcd
  const ledDim = ledFaintColor ?? theme.color.lcdFaint
  let labelColor = idleColor

  if (isAmber) {
    labelColor = markColor
  } else if (isSelected) {
    labelColor = activeColor
  }

  return (
    <PressableView
      accessibilityLabel={label}
      disabled={disabled}
      selected={isSelected || isAmber}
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
          {isAmber
            ? icon
            : (
              <View style={[styles.led, { backgroundColor: isSelected ? led : ledDim }]} />
            )
          }

          <LabelView style={{ color: labelColor }}>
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
    flexDirection: 'row',
    gap: 7,
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  hit: {
    alignSelf: 'flex-start',
  },
  led: {
    borderRadius: 3,
    height: 6,
    width: 6,
  },
  surface: {
    borderRadius: 999,
  },
})
