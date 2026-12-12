// React
import { ReactNode } from 'react'
import { StyleProp, StyleSheet, ViewStyle } from 'react-native'

// UI
import { FadeFillView } from '../FadeFillView/FadeFillView'
import { LedView } from '../LedView/LedView'
import { PressableView } from '../PressableView/PressableView'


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
  const isSelected = active === true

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

      <LedView
        active={isSelected}
        color={ledColor}
        faintColor={ledFaintColor}
        size="small"
        style={styles.led}
      />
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
    bottom: 5,
    left: '50%',
    marginLeft: -2,
    position: 'absolute',
  },
})
