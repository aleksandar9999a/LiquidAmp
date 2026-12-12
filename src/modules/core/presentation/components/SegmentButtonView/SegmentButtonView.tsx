// React
import { StyleProp, StyleSheet, ViewStyle } from 'react-native'

// UI
import { FadeFillView } from '../FadeFillView/FadeFillView'
import { H6View } from '../H6View/H6View'
import { PressableView } from '../PressableView/PressableView'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


const minimumLabelScale = 0.75

type SegmentButtonViewProps = {
  color?: string
  label?: string
  onPress?: () => void
  selectedColor?: string
  disabled?: boolean
  active?: boolean
  style?: StyleProp<ViewStyle>
}

export function SegmentButtonView({ color, disabled, active, label = '', onPress, selectedColor, style }: SegmentButtonViewProps) {
  const theme = useTheme()
  const isSelected = active === true
  const labelColor = isSelected ? (selectedColor ?? theme.color.text) : (color ?? theme.color.textSecondary)

  return (
    <PressableView
      accessibilityLabel={label}
      disabled={disabled}
      selected={isSelected}
      onPress={onPress}
      style={[styles.button, style]}
    >
      <FadeFillView color="rgba(255, 255, 255, 0.18)" isVisible={isSelected} />

      <H6View
        adjustsFontSizeToFit
        minimumFontScale={minimumLabelScale}
        numberOfLines={1}
        style={{ color: labelColor }}
      >
        {label}
      </H6View>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 999,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
})
