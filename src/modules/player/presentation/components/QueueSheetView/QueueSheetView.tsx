// React
import { useEffect, useRef, useState } from 'react'
import { GestureResponderEvent, LayoutChangeEvent, ScrollView, StyleSheet, View } from 'react-native'

// UI
import { GlassSurfaceView, GripView, LabelView, LcdPanelView, LcdTextView, SpanView, ToolButtonView, useTheme } from '@/core'
import { QueueRow, QueueRowView } from '../QueueRowView/QueueRowView'

// Third-Party Libs
import Animated, { Easing, SharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated'


export const queueSheetHeadHeight = 68

const tapSlop = 4
const dragThreshold = 40
const openThreshold = 0.5
const sheetTiming = {
  duration: 450,
  easing: Easing.bezier(0.32, 0.72, 0, 1),
}

type QueueSheetViewProps = {
  addLabel: string
  counterText: string
  isOpen: boolean
  miscLabel: string
  onOpenChange: (isOpen: boolean) => void
  onRowPress: (index: number) => void
  progress: SharedValue<number>
  removeLabel: string
  rows: QueueRow[]
  selectLabel: string
  title: string
  totalText: string
  upNextLabel: string
  upNextText: string
}

const clampProgress = (value: number) => {
  return Math.min(1, Math.max(0, value))
}

export function QueueSheetView({ addLabel, counterText, isOpen, miscLabel, onOpenChange, onRowPress, progress, removeLabel, rows, selectLabel, title, totalText, upNextLabel, upNextText }: QueueSheetViewProps) {
  const theme = useTheme()
  const [sheetHeight, setSheetHeight] = useState(0)
  const gestureStartY = useRef(0)
  const gestureStartProgress = useRef(0)
  const travel = Math.max(0, sheetHeight - queueSheetHeadHeight)
  const isMeasured = sheetHeight > 0
  const sheetStyle = useAnimatedStyle(() => {
    return {
      opacity: isMeasured ? 1 : 0,
      transform: [{ translateY: (1 - progress.get()) * travel }],
    }
  })

  useEffect(() => {
    progress.set(withTiming(isOpen ? 1 : 0, sheetTiming))
  }, [isOpen, progress])

  const isOpenAfter = (drag: number) => {
    if (Math.abs(drag) < tapSlop) {
      return !isOpen
    }

    if (drag < -dragThreshold) {
      return true
    }

    if (drag > dragThreshold) {
      return false
    }

    return progress.get() > openThreshold
  }

  function handleSheetLayout(event: LayoutChangeEvent) {
    setSheetHeight(event.nativeEvent.layout.height)
  }

  function handleShouldRespond() {
    return true
  }

  function handleTerminationRequest() {
    return false
  }

  function handleGrant(event: GestureResponderEvent) {
    gestureStartY.current = event.nativeEvent.pageY
    gestureStartProgress.current = progress.get()
  }

  function handleMove(event: GestureResponderEvent) {
    if (travel <= 0) {
      return
    }

    const drag = event.nativeEvent.pageY - gestureStartY.current

    progress.set(clampProgress(gestureStartProgress.current - drag / travel))
  }

  function handleRelease(event: GestureResponderEvent) {
    const isNextOpen = isOpenAfter(event.nativeEvent.pageY - gestureStartY.current)

    progress.set(withTiming(isNextOpen ? 1 : 0, sheetTiming))
    onOpenChange(isNextOpen)
  }

  return (
    <Animated.View onLayout={handleSheetLayout} style={[styles.slot, sheetStyle]}>
      <GlassSurfaceView style={styles.sheet}>
        <View
          accessibilityLabel={title}
          accessibilityRole="button"
          onMoveShouldSetResponder={handleShouldRespond}
          onResponderGrant={handleGrant}
          onResponderMove={handleMove}
          onResponderRelease={handleRelease}
          onResponderTerminationRequest={handleTerminationRequest}
          onStartShouldSetResponder={handleShouldRespond}
          style={styles.head}
        >
          <View style={styles.grabber} />

          <View style={styles.windowTitle}>
            <GripView />

            <LabelView numberOfLines={1} style={styles.windowLabel}>
              {title}
            </LabelView>

            <GripView />
          </View>

          <View style={styles.upNext}>
            <LabelView style={[styles.upNextLabel, { color: theme.color.amber }]}>{upNextLabel}</LabelView>

            <LcdTextView numberOfLines={1} style={styles.upNextText}>{upNextText}</LcdTextView>

            <SpanView style={[styles.counter, { color: theme.color.textSecondary }]}>{counterText}</SpanView>
          </View>
        </View>

        <LcdPanelView style={styles.list}>
          <ScrollView>
            {rows.map((row, index) => (
              <QueueRowView
                key={row.key}
                index={index}
                onPress={onRowPress}
                row={row}
              />
            ))}
          </ScrollView>
        </LcdPanelView>

        <View style={styles.footer}>
          <ToolButtonView label={`+ ${addLabel}`} style={styles.tool} />

          <ToolButtonView label={`− ${removeLabel}`} style={styles.tool} />

          <ToolButtonView label={selectLabel} style={styles.tool} />

          <ToolButtonView label={miscLabel} style={styles.tool} />

          <LcdPanelView style={styles.total}>
            <LcdTextView style={styles.totalText}>{totalText}</LcdTextView>
          </LcdPanelView>
        </View>
      </GlassSurfaceView>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  counter: {
    fontSize: 11,
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    marginTop: 10,
  },
  grabber: {
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 3,
    height: 5,
    marginBottom: 6,
    width: 38,
  },
  head: {
    height: queueSheetHeadHeight,
    paddingTop: 7,
  },
  list: {
    borderRadius: 16,
    flex: 1,
    marginTop: 12,
    padding: 6,
  },
  sheet: {
    borderRadius: 30,
    flex: 1,
    paddingBottom: 10,
    paddingHorizontal: 10,
  },
  slot: {
    flex: 1,
  },
  tool: {
    flexShrink: 1,
  },
  total: {
    borderRadius: 10,
    height: 30,
    justifyContent: 'center',
    marginLeft: 'auto',
    paddingHorizontal: 10,
  },
  totalText: {
    fontSize: 11.5,
  },
  upNext: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    height: 22,
    marginTop: 2,
    paddingHorizontal: 8,
  },
  upNextLabel: {
    fontSize: 9.5,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  upNextText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '500',
  },
  windowLabel: {
    fontSize: 10.5,
    letterSpacing: 2.3,
    textTransform: 'uppercase',
  },
  windowTitle: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    height: 26,
    paddingHorizontal: 8,
  },
})
