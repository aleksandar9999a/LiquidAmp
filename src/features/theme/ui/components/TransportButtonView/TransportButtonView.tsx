// React
import { ReactNode } from 'react'
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// UI
import { FadeFillView } from '../FadeFillView/FadeFillView'
import { PressableView } from '../PressableView/PressableView'

// Hooks
import { useTheme } from '../../../hooks/useTheme/useTheme'


type TransportButtonViewProps = {
  accessibilityLabel?: string
  icon?: ReactNode
  ledColor?: string
  ledFaintColor?: string
  onPress?: () => void
  disabled?: boolean
  active?: boolean
  style?: StyleProp<ViewStyle>
}

export function TransportButtonView({ accessibilityLabel = '', icon, disabled, active, ledColor, ledFaintColor, onPress, style }: TransportButtonViewProps) {
  const theme = useTheme()
  const isSelected = active === true
  const led = isSelected ? (ledColor ?? theme.color.lcd) : (ledFaintColor ?? theme.color.lcdFaint)

  return (
    <PressableView
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      selected={isSelected}
      onPress={onPress}
      style={[styles.button, style]}
    >
      <FadeFillView color="rgba(255, 255, 255, 0.16)" isVisible={isSelected} />

      {icon}

      <View style={[styles.led, { backgroundColor: led }]} />
    </PressableView>
  )
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 23,
    flex: 1,
    height: 46,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  led: {
    borderRadius: 2,
    bottom: 5,
    height: 4,
    left: '50%',
    marginLeft: -2,
    position: 'absolute',
    width: 4,
  },
})
