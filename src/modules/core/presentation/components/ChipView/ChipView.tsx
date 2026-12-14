// React
import { ReactNode, useState } from 'react'
import { Animated, Easing, StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// UI
import { GlassSurfaceFill, GlassSurfaceView } from '../GlassSurfaceView/GlassSurfaceView'
import { LabelView } from '../LabelView/LabelView'
import { LedView } from '../LedView/LedView'
import { PressableView } from '../PressableView/PressableView'

// Helpers
import { nativeValue } from '../../../helpers/nativeValue/nativeValue'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'

// Hooks
import { useMotion } from '../../hooks/useMotion/useMotion'
import { useTheme } from '../../hooks/useTheme/useTheme'


const minimumLabelScale = 0.75
const flashPeak = 0.4
// The flash lights up fast and fades out slowly, like a lamp.
const flashRiseShare = 0.2

type ChipViewProps = {
  color?: string
  glassMode?: GlassMode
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
  const motion = useMotion()
  const [flash] = useState(() => nativeValue(0))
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

  function handlePress() {
    if (isAmber) {
      Animated.sequence([
        Animated.timing(flash, {
          duration: motion.flashMs * flashRiseShare,
          toValue: flashPeak,
          useNativeDriver: true,
        }),
        Animated.timing(flash, {
          duration: motion.flashMs * (1 - flashRiseShare),
          easing: Easing.out(Easing.quad),
          toValue: 0,
          useNativeDriver: true,
        }),
      ]).start()
    }

    onPress?.()
  }

  return (
    <PressableView
      accessibilityLabel={label}
      disabled={disabled}
      selected={isSelected || isAmber}
      onPress={handlePress}
      style={[styles.hit, style]}
    >
      <GlassSurfaceView
        glassMode={glassMode}
        interactive
        style={styles.surface}
        surface={surface}
      >
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: markColor, opacity: flash }]}
        />

        <View style={styles.content}>
          {isAmber
            ? icon
            : (
              <LedView
                active={isSelected}
                color={led}
                faintColor={ledDim}
              />
            )
          }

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
  label: {
    flexShrink: 1,
  },
  surface: {
    borderRadius: 999,
  },
})
