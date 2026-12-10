// React
import { ReactNode } from 'react'
import { StyleProp, StyleSheet, ViewStyle } from 'react-native'

// UI
import { FadeFillView } from '../FadeFillView/FadeFillView'
import { PressableView } from '../PressableView/PressableView'
import { SmallView } from '../SmallView/SmallView'

// Hooks
import { useTheme } from '../../../hooks/useTheme/useTheme'


type TabButtonViewProps = {
  color?: string
  icon?: ReactNode
  label?: string
  onPress?: () => void
  selectedColor?: string
  disabled?: boolean
  active?: boolean
  style?: StyleProp<ViewStyle>
}

export function TabButtonView({ color, icon, disabled, active, label = '', onPress, selectedColor, style }: TabButtonViewProps) {
  const theme = useTheme()
  const isSelected = active === true
  const contentColor = isSelected ? (selectedColor ?? theme.color.amber) : (color ?? theme.color.textSecondary)

  return (
    <PressableView
      accessibilityLabel={label}
      disabled={disabled}
      selected={isSelected}
      onPress={onPress}
      style={[styles.button, style]}
    >
      <FadeFillView color="rgba(255, 255, 255, 0.14)" isVisible={isSelected} />

      {icon}

      <SmallView style={{ color: contentColor }}>
        {label}
      </SmallView>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 999,
    flex: 1,
    gap: 2,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingVertical: 6,
  },
})
