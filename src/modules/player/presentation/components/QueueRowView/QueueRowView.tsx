// React
import { StyleSheet } from 'react-native'

// UI
import { LcdTextView, PressableView, useTheme } from '@/core'


export type QueueRow = {
  key: string
  number: string
  text: string
  durationText: string
  isCurrent: boolean
}

type QueueRowViewProps = {
  index: number
  onPress: (index: number) => void
  row: QueueRow
}

export function QueueRowView({ index, onPress, row }: QueueRowViewProps) {
  const theme = useTheme()
  const textStyle = row.isCurrent ? [styles.text, styles.currentText] : [styles.text, styles.idleText]

  function handlePress() {
    onPress(index)
  }

  return (
    <PressableView
      accessibilityLabel={row.text}
      onPress={handlePress}
      selected={row.isCurrent}
      style={[styles.row, row.isCurrent ? { backgroundColor: theme.color.select } : undefined]}
    >
      <LcdTextView style={[textStyle, styles.number]}>{row.number}</LcdTextView>

      <LcdTextView numberOfLines={1} style={[textStyle, styles.title]}>{row.text}</LcdTextView>

      <LcdTextView style={[textStyle, styles.duration]}>{row.durationText}</LcdTextView>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  currentText: {
    color: '#FFFFFF',
    textShadowColor: 'transparent',
  },
  duration: {
    opacity: 0.85,
  },
  idleText: {
    textShadowColor: 'rgba(60, 255, 107, 0.35)',
  },
  number: {
    opacity: 0.7,
    textAlign: 'right',
    width: 22,
  },
  row: {
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    height: 32,
    paddingHorizontal: 8,
  },
  text: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  title: {
    flex: 1,
  },
})
