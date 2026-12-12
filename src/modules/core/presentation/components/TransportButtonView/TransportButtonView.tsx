// React
import { ReactNode } from 'react'
import { StyleProp, StyleSheet, ViewStyle } from 'react-native'

// UI
import { FadeFillView } from '../FadeFillView/FadeFillView'
import { PressableView } from '../PressableView/PressableView'


type TransportButtonViewProps = {
  accessibilityLabel?: string
  icon?: ReactNode
  onPress?: () => void
  disabled?: boolean
  active?: boolean
  style?: StyleProp<ViewStyle>
}

export function TransportButtonView({ accessibilityLabel = '', icon, disabled, active, onPress, style }: TransportButtonViewProps) {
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
})
