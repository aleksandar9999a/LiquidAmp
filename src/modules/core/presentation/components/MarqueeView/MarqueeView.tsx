// React
import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, LayoutChangeEvent, StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// UI
import { LcdTextView } from '../LcdTextView/LcdTextView'

// Helpers
import { nativeValue } from '../../../helpers/nativeValue/nativeValue'

// Types
import { TextRoleStyle } from '../../../domain/types/textRoleStyle/textRoleStyle'

// Third-Party Libs
import { LinearGradient } from 'expo-linear-gradient'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


const pixelsPerSecond = 18
const millisecondsPerSecond = 1000
const leftEdgeStart = { x: 0, y: 0.5 }
const leftEdgeEnd = { x: 1, y: 0.5 }

type MarqueeViewProps = {
  text: string
  edgeColor?: string
  active?: boolean
  style?: StyleProp<ViewStyle>
  textStyle?: StyleProp<TextRoleStyle>
}

export function MarqueeView({ active, edgeColor, style, text, textStyle }: MarqueeViewProps) {
  const theme = useTheme()
  const [offset] = useState(() => nativeValue(0))
  const running = useRef<{ stop: () => void } | null>(null)
  const textSeen = useRef(text)
  const [loopWidth, setLoopWidth] = useState(0)
  const isScrolling = active === true
  const edge = edgeColor ?? theme.color.lcdBlack
  const [trackStyle] = useState(() => {
    return {
      transform: [
        {
          translateX: offset.interpolate({
            inputRange: [0, 1],
            outputRange: [0, -1],
          }),
        },
      ],
    }
  })

  useEffect(() => {
    let isCurrent = true
    const textChanged = textSeen.current !== text

    textSeen.current = text

    function stopRunning() {
      running.current?.stop()
      running.current = null
    }

    function runCycle(width: number) {
      offset.setValue(0)

      const cycle = Animated.loop(
        Animated.timing(offset, {
          duration: (width / pixelsPerSecond) * millisecondsPerSecond,
          easing: Easing.linear,
          toValue: width,
          useNativeDriver: true,
        }),
      )

      running.current = cycle
      cycle.start()
    }

    function playFrom(from: number, width: number) {
      const clamped = from <= 0 || from >= width ? 0 : from

      if (clamped === 0) {
        runCycle(width)

        return
      }

      offset.setValue(clamped)

      const remainder = Animated.timing(offset, {
        duration: ((width - clamped) / pixelsPerSecond) * millisecondsPerSecond,
        easing: Easing.linear,
        toValue: width,
        useNativeDriver: true,
      })

      running.current = remainder
      remainder.start(({ finished }) => {
        if (!finished || !isCurrent) {
          return
        }

        runCycle(width)
      })
    }

    stopRunning()

    if (textChanged) {
      offset.setValue(0)
    }

    if (!isScrolling || loopWidth <= 0) {
      return () => {
        isCurrent = false
        stopRunning()
      }
    }

    offset.stopAnimation((value) => {
      if (!isCurrent) {
        return
      }

      playFrom(textChanged ? 0 : value, loopWidth)
    })

    return () => {
      isCurrent = false
      stopRunning()
    }
  }, [isScrolling, loopWidth, offset, text])

  function handleTextLayout(event: LayoutChangeEvent) {
    const next = event.nativeEvent.layout.width

    setLoopWidth((current) => {
      if (current === next) {
        return current
      }

      return next
    })
  }

  return (
    <View style={[styles.window, style]}>
      <LcdTextView numberOfLines={1} style={[textStyle, styles.placeholder]}>
        {text}
      </LcdTextView>

      <Animated.View style={[styles.track, trackStyle]}>
        <LcdTextView onLayout={handleTextLayout} style={[styles.text, textStyle]}>
          {text}
        </LcdTextView>

        <LcdTextView style={[styles.text, textStyle]}>{text}</LcdTextView>
      </Animated.View>

      <LinearGradient
        colors={[edge, 'transparent']}
        end={leftEdgeEnd}
        pointerEvents="none"
        start={leftEdgeStart}
        style={[styles.edge, styles.leftEdge]}
      />

      <LinearGradient
        colors={['transparent', edge]}
        end={leftEdgeEnd}
        pointerEvents="none"
        start={leftEdgeStart}
        style={[styles.edge, styles.rightEdge]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  edge: {
    bottom: 0,
    position: 'absolute',
    top: 0,
    width: 10,
  },
  leftEdge: {
    left: 0,
  },
  rightEdge: {
    right: 0,
  },
  placeholder: {
    opacity: 0,
  },
  text: {
    flexShrink: 0,
  },
  track: {
    flexDirection: 'row',
    left: 0,
    position: 'absolute',
    top: 0,
    width: 4000,
  },
  window: {
    overflow: 'hidden',
  },
})
