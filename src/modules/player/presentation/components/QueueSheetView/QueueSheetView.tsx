// React
import { ReactNode, useEffect, useRef, useState } from 'react'
import { GestureResponderEvent, LayoutChangeEvent, ScrollView, StyleSheet, View } from 'react-native'

// Modules
import { GlassSurfaceView, GripView, LabelView, LcdPanelView, LcdTextView, SpanView, ToolButtonView, useMotion, useTheme } from '@/core'
import { QueueRow, QueueRowView } from '../QueueRowView/QueueRowView'

// Third-Party Libs
import Animated, { Easing, SharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated'


export const queueSheetHeadHeight = 68

const tapSlop = 4
// An upward drag this long on the content above opens the sheet; shorter ones stay with the content.
const pullSlop = 10
const dragThreshold = 40
const openThreshold = 0.5
// Points per millisecond; a faster flick decides the direction even over a short drag.
const flickVelocity = 0.5
// A finger that rests this long before lifting has no flick left.
const flickWindowMs = 80
const millisecondsPerSecond = 1000
const stretchFactor = 0.55
const sheetTiming = {
  duration: 450,
  easing: Easing.bezier(0.32, 0.72, 0, 1),
}
const sheetSpring = {
  damping: 24,
  mass: 1,
  stiffness: 220,
}
// Room above the open sheet, so its spring past the top is not clipped.
const sheetStretchRoom = 16
// Reaches past the tab bar so the resting sheet keeps going under the glass.
const sheetOverhang = 160

type QueueSheetViewProps = {
  addLabel: string
  areRowsDisabled?: boolean
  counterText: string
  isOpen: boolean
  isRemoveDisabled: boolean
  isSelecting: boolean
  miscLabel: string
  onAdd: () => void
  onMisc: () => void
  onOpenChange: (isOpen: boolean) => void
  onRemove: () => void
  onRowPress: (index: number) => void
  onSelect: () => void
  openTop: number
  progress: SharedValue<number>
  removeLabel: string
  rows: QueueRow[]
  selectLabel: string
  title: string
  totalText: string
  upNextLabel: string
  upNextText: string
  children?: ReactNode
}

const rubberBand = (overshoot: number, limit: number) => {
  if (limit <= 0) {
    return 0
  }

  return limit * (1 - 1 / ((overshoot * stretchFactor) / limit + 1))
}

export function QueueSheetView({ addLabel, areRowsDisabled = false, children, counterText, isOpen, isRemoveDisabled, isSelecting, miscLabel, onAdd, onMisc, onOpenChange, onRemove, onRowPress, onSelect, openTop, progress, removeLabel, rows, selectLabel, title, totalText, upNextLabel, upNextText }: QueueSheetViewProps) {
  const theme = useTheme()
  const motion = useMotion()
  const [sheetHeight, setSheetHeight] = useState(0)
  const touchStartX = useRef(0)
  const touchStartY = useRef(0)
  const gestureStartY = useRef(0)
  const gestureStartProgress = useRef(0)
  const lastMoveY = useRef(0)
  const lastMoveTime = useRef(0)
  const dragVelocity = useRef(0)
  const isSettlingFromDrag = useRef(false)
  const isHeadDragging = useRef(false)
  const travel = Math.max(0, sheetHeight - queueSheetHeadHeight)
  const isMeasured = sheetHeight > 0
  const canOvershoot = !motion.isReduced
  const sheetStyle = useAnimatedStyle(() => {
    return {
      opacity: isMeasured ? 1 : 0,
      transform: [{ translateY: (1 - progress.get()) * travel }],
    }
  })

  useEffect(() => {
    // A drag already started the settle with the finger's speed, so the state change must not restart it.
    if (isSettlingFromDrag.current) {
      isSettlingFromDrag.current = false

      return
    }

    const target = isOpen ? 1 : 0

    progress.set(canOvershoot ? withSpring(target, sheetSpring) : withTiming(target, sheetTiming))
  }, [canOvershoot, isOpen, progress])

  const stretchedProgress = (value: number) => {
    if (value > 1) {
      return 1 + rubberBand((value - 1) * travel, motion.stretchLimit) / travel
    }

    if (value < 0) {
      return -rubberBand(-value * travel, motion.stretchLimit) / travel
    }

    return value
  }

  const isOpenAfter = (drag: number, velocity: number) => {
    if (Math.abs(drag) < tapSlop) {
      return !isOpen
    }

    if (velocity < -flickVelocity) {
      return true
    }

    if (velocity > flickVelocity) {
      return false
    }

    if (drag < -dragThreshold) {
      return true
    }

    if (drag > dragThreshold) {
      return false
    }

    return progress.get() > openThreshold
  }

  const settle = (isNextOpen: boolean, velocity: number) => {
    const target = isNextOpen ? 1 : 0

    if (!canOvershoot || travel <= 0) {
      progress.set(withTiming(target, sheetTiming))

      return
    }

    progress.set(withSpring(target, { ...sheetSpring, velocity: (-velocity * millisecondsPerSecond) / travel }))
  }

  function handleSheetLayout(event: LayoutChangeEvent) {
    setSheetHeight(event.nativeEvent.layout.height)
  }

  function handleShouldRespond() {
    return true
  }

  function handleTouchStart(event: GestureResponderEvent) {
    touchStartX.current = event.nativeEvent.pageX
    touchStartY.current = event.nativeEvent.pageY

    return false
  }

  function handleShouldCapturePull(event: GestureResponderEvent) {
    // React Native grants the pull before the head can refuse it, and that grant would restart the head's drag.
    if (isOpen || travel <= 0 || isHeadDragging.current) {
      return false
    }

    const pullX = event.nativeEvent.pageX - touchStartX.current
    const pullY = event.nativeEvent.pageY - touchStartY.current

    return pullY < -pullSlop && Math.abs(pullY) > Math.abs(pullX)
  }

  function handleTerminationRequest() {
    return false
  }

  function handleGrant(event: GestureResponderEvent) {
    gestureStartY.current = event.nativeEvent.pageY
    gestureStartProgress.current = progress.get()
    lastMoveY.current = event.nativeEvent.pageY
    lastMoveTime.current = event.nativeEvent.timestamp
    dragVelocity.current = 0
  }

  function handleMove(event: GestureResponderEvent) {
    if (travel <= 0) {
      return
    }

    const { pageY, timestamp } = event.nativeEvent
    const elapsed = timestamp - lastMoveTime.current
    const drag = pageY - gestureStartY.current

    if (elapsed > 0) {
      dragVelocity.current = (pageY - lastMoveY.current) / elapsed
    }

    lastMoveY.current = pageY
    lastMoveTime.current = timestamp
    progress.set(stretchedProgress(gestureStartProgress.current - drag / travel))
  }

  function handleRelease(event: GestureResponderEvent) {
    const isFlickFresh = event.nativeEvent.timestamp - lastMoveTime.current < flickWindowMs
    const velocity = isFlickFresh ? dragVelocity.current : 0
    const isNextOpen = isOpenAfter(event.nativeEvent.pageY - gestureStartY.current, velocity)

    settle(isNextOpen, velocity)

    if (isNextOpen !== isOpen) {
      isSettlingFromDrag.current = true
      onOpenChange(isNextOpen)
    }
  }

  function handleHeadGrant(event: GestureResponderEvent) {
    isHeadDragging.current = true
    handleGrant(event)
  }

  function handleHeadRelease(event: GestureResponderEvent) {
    isHeadDragging.current = false
    handleRelease(event)
  }

  function handleHeadTerminate() {
    isHeadDragging.current = false
  }

  function handleAdd() {
    onAdd()
  }

  function handleRemove() {
    onRemove()
  }

  function handleSelect() {
    onSelect()
  }

  function handleMisc() {
    onMisc()
  }

  return (
    <View
      onMoveShouldSetResponderCapture={handleShouldCapturePull}
      onResponderGrant={handleGrant}
      onResponderMove={handleMove}
      onResponderRelease={handleRelease}
      onResponderTerminationRequest={handleTerminationRequest}
      onStartShouldSetResponderCapture={handleTouchStart}
      style={styles.area}
    >
      {children}

      <View pointerEvents="box-none" style={[styles.clip, { top: openTop - sheetStretchRoom }]}>
        <View pointerEvents="box-none" style={styles.slotArea}>
          <Animated.View onLayout={handleSheetLayout} style={[styles.slot, sheetStyle]}>
            <GlassSurfaceView style={styles.sheet}>
              <View
                accessibilityLabel={title}
                accessibilityRole="button"
                onMoveShouldSetResponder={handleShouldRespond}
                onResponderGrant={handleHeadGrant}
                onResponderMove={handleMove}
                onResponderRelease={handleHeadRelease}
                onResponderTerminate={handleHeadTerminate}
                onResponderTerminationRequest={handleTerminationRequest}
                onStartShouldSetResponder={handleShouldRespond}
                style={styles.head}
              >
                <View style={styles.grabber} />

                <View style={styles.windowTitle}>
                  <GripView />

                  <LabelView numberOfLines={1}>{title}</LabelView>

                  <GripView />
                </View>

                <View style={styles.upNext}>
                  <LabelView style={{ color: theme.color.amber }}>{upNextLabel}</LabelView>

                  <LcdTextView numberOfLines={1} style={styles.upNextText}>{upNextText}</LcdTextView>

                  <SpanView style={{ color: theme.color.textSecondary }}>{counterText}</SpanView>
                </View>
              </View>

              <LcdPanelView style={styles.list}>
                <ScrollView scrollEnabled={isOpen}>
                  {rows.map((row, index) => (
                    <QueueRowView
                      key={row.key}
                      disabled={areRowsDisabled}
                      hasDivider={index > 0}
                      index={index}
                      onPress={onRowPress}
                      row={row}
                    />
                  ))}
                </ScrollView>
              </LcdPanelView>

              <View style={styles.footer}>
                <ToolButtonView
                  label={`+ ${addLabel}`}
                  onPress={handleAdd}
                  style={styles.tool}
                />

                <ToolButtonView
                  disabled={isRemoveDisabled}
                  label={`− ${removeLabel}`}
                  onPress={handleRemove}
                  style={styles.tool}
                />

                <ToolButtonView
                  color={isSelecting ? theme.color.amber : undefined}
                  label={selectLabel}
                  onPress={handleSelect}
                  style={styles.tool}
                />

                <ToolButtonView
                  label={miscLabel}
                  onPress={handleMisc}
                  style={styles.tool}
                />

                <LcdPanelView style={styles.total}>
                  <LcdTextView>{totalText}</LcdTextView>
                </LcdPanelView>
              </View>
            </GlassSurfaceView>
          </Animated.View>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  area: {
    flex: 1,
  },
  clip: {
    bottom: -sheetOverhang,
    left: 0,
    overflow: 'hidden',
    paddingHorizontal: 12,
    position: 'absolute',
    right: 0,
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
  slotArea: {
    flex: 1,
    marginBottom: sheetOverhang + 12,
    marginTop: sheetStretchRoom,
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
  upNext: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    height: 22,
    marginTop: 2,
    paddingHorizontal: 8,
  },
  upNextText: {
    flex: 1,
  },
  windowTitle: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    height: 26,
    paddingHorizontal: 8,
  },
})
