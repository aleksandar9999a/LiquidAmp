// React
import { ReactNode } from 'react'
import { StyleProp, StyleSheet, ViewStyle } from 'react-native'

// UI
import { PressableView } from '../PressableView/PressableView'


const paddingBySize = {
  clear: { paddingHorizontal: 0, paddingVertical: 0 },
  mini: { paddingHorizontal: 8, paddingVertical: 10 },
} as const

type IconButtonSize = keyof typeof paddingBySize

type IconButtonViewProps = {
  accessibilityLabel?: string
  icon?: ReactNode
  onPress?: () => void
  size?: IconButtonSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function IconButtonView({ accessibilityLabel = '', icon, disabled, onPress, size = 'mini', style }: IconButtonViewProps) {
  return (
    <PressableView
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, paddingBySize[size], style]}
    >
      {icon}
    </PressableView>
  )
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})
