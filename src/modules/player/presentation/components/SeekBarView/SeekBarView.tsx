// React
import { useState } from 'react'
import { GestureResponderEvent, LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native'

// UI
import { seekPosition } from '../../../helpers/seekPosition/seekPosition'

// Hooks
import { useTheme } from '@/core'


type SeekBarViewProps = {
  accessibilityLabel: string
  duration: number
  onSeek: (position: number) => void
  position: number
}

export function SeekBarView({ accessibilityLabel, duration, onSeek, position }: SeekBarViewProps) {
  const theme = useTheme()
  const [barWidth, setBarWidth] = useState(0)
  const hasDuration = duration > 0
  const fillRatio = hasDuration ? position / duration : 0
  const fillWidth = `${fillRatio * 100}%`

  function handleLayout(event: LayoutChangeEvent) {
    setBarWidth(event.nativeEvent.layout.width)
  }

  function handlePress(event: GestureResponderEvent) {
    onSeek(seekPosition(event.nativeEvent.locationX, barWidth, duration))
  }

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      disabled={!hasDuration}
      hitSlop={12}
      onLayout={handleLayout}
      onPress={handlePress}
      style={styles.bar}
    >
      <View style={[styles.groove, { backgroundColor: theme.color.lcdFaint }]}>
        <View style={[styles.fill, { backgroundColor: theme.color.lcd, width: fillWidth }]} />
      </View>

      <View style={[styles.thumb, { backgroundColor: theme.color.text, left: fillWidth }]} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  bar: {
    height: 28,
    justifyContent: 'center',
  },
  fill: {
    height: 4,
  },
  groove: {
    borderRadius: 2,
    height: 4,
    overflow: 'hidden',
  },
  thumb: {
    borderRadius: 6,
    height: 12,
    marginLeft: -6,
    marginTop: -6,
    position: 'absolute',
    top: '50%',
    width: 12,
  },
})
