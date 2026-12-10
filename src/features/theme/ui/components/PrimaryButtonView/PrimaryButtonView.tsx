// React
import { ReactNode } from 'react'
import { StyleProp, StyleSheet, ViewStyle } from 'react-native'

// UI
import { H5View } from '../H5View/H5View'
import { PressableView } from '../PressableView/PressableView'

// Hooks
import { useTheme } from '../../../hooks/useTheme/useTheme'


export const primaryLabelColor = '#1D1204'

const paddingBySize = {
  large: 12,
  regular: 8,
} as const

type PrimaryButtonSize = keyof typeof paddingBySize

type PrimaryButtonViewProps = {
  fillColor?: string
  label?: string
  onPress?: () => void
  size?: PrimaryButtonSize
  icon?: ReactNode
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function PrimaryButtonView({ fillColor, icon, disabled, label = '', onPress, size = 'regular', style }: PrimaryButtonViewProps) {
  const theme = useTheme()
  const backgroundColor = fillColor ?? theme.color.amber

  return (
    <PressableView
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        {
          backgroundColor,
          paddingVertical: paddingBySize[size],
        },
        style,
      ]}
    >
      {icon}

      <H5View style={{ color: primaryLabelColor }}>
        {label}
      </H5View>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 7,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
})
