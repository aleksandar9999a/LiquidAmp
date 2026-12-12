// React
import { useEffect } from 'react'
import { LayoutChangeEvent, StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// UI
import { LcdTextView } from '../LcdTextView/LcdTextView'

// Types
import { TextRoleStyle } from '../../../domain/types/textRoleStyle/textRoleStyle'

// Third-Party Libs
import { LinearGradient } from 'expo-linear-gradient'
import Animated, { useAnimatedStyle, useFrameCallback, useSharedValue } from 'react-native-reanimated'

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
  const offset = useSharedValue(0)
  const loopWidth = useSharedValue(0)
  const isScrolling = active === true
  const edge = edgeColor ?? theme.color.lcdBlack
  const frameCallback = useFrameCallback((frame) => {
    const width = loopWidth.get()

    if (width <= 0) {
      return
    }

    const step = ((frame.timeSincePreviousFrame ?? 0) * pixelsPerSecond) / millisecondsPerSecond

    offset.set((offset.get() + step) % width)
  }, false)
  const trackStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: -offset.get() }],
    }
  })

  useEffect(() => {
    frameCallback.setActive(isScrolling)
  }, [frameCallback, isScrolling])

  function handleTextLayout(event: LayoutChangeEvent) {
    loopWidth.set(event.nativeEvent.layout.width)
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

        <LcdTextView style={[styles.text, textStyle]}>
          {text}
        </LcdTextView>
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
