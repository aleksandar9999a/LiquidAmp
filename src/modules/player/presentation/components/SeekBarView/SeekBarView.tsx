// React
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

// UI
import { SliderView, SpanView, useTheme } from '@/core'
import { formatTime } from '../../../helpers/formatTime/formatTime'


// A little longer than the 200 ms status step of the player, so the bar never stops between updates.
const positionGlideMs = 250

type SeekBarViewProps = {
  accessibilityLabel: string
  duration: number
  onSeek: (position: number) => void
  position: number
  isGliding?: boolean
  marks?: number[]
  middleText?: string
}

export function SeekBarView({ accessibilityLabel, duration, isGliding = false, marks = [], middleText = '', onSeek, position }: SeekBarViewProps) {
  const theme = useTheme()
  const [dragRatio, setDragRatio] = useState<number | null>(null)
  const hasDuration = duration > 0
  const ratio = hasDuration ? position / duration : 0
  const shownPosition = dragRatio === null ? position : dragRatio * duration
  const markRatios = hasDuration ? marks.map((mark) => mark / duration) : []

  function handleChange(value: number) {
    setDragRatio(value)
  }

  function handleRelease(value: number) {
    setDragRatio(null)
    onSeek(value * duration)
  }

  return (
    <View style={styles.seek}>
      <SliderView
        accessibilityLabel={accessibilityLabel}
        disabled={!hasDuration}
        fillColors={[theme.color.ember, theme.color.amber]}
        glideMs={isGliding ? positionGlideMs : 0}
        marks={markRatios}
        onChange={handleChange}
        onRelease={handleRelease}
        value={ratio}
      />

      <View style={styles.times}>
        <SpanView style={[styles.time, { color: theme.color.textSecondary }]}>{formatTime(shownPosition)}</SpanView>

        <SpanView numberOfLines={1} style={[styles.middle, { color: theme.color.amber }]}>{middleText}</SpanView>

        <SpanView style={[styles.time, { color: theme.color.textSecondary }]}>{`-${formatTime(duration - shownPosition)}`}</SpanView>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  middle: {
    flex: 1,
    fontSize: 10,
    letterSpacing: 1,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  seek: {
    marginHorizontal: 6,
    marginTop: 4,
  },
  time: {
    fontSize: 11,
  },
  times: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: -3,
  },
})
