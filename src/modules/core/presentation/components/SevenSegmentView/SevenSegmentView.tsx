// React
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// Helpers
import { segmentsFor } from '../../../helpers/segmentsFor/segmentsFor'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


const thicknessRatio = 0.14
const digitWidthRatio = 0.52
const gapRatio = 0.17
const startRatio = 0.11
const colonTopRatio = 0.27
const colonBottomRatio = 0.63
const longInsetRatio = 1.4
const shortInsetRatio = 0.8
const lowerInsetRatio = 0.6
const segmentCornerDivisor = 2.4
const colonCornerDivisor = 3
const skewDegrees = '-6deg'
const segmentNames = ['a', 'b', 'c', 'd', 'e', 'f', 'g']

type SegmentRect = {
  key: string
  x: number
  y: number
  width: number
  height: number
  radius: number
  isLit: boolean
}

type SevenSegmentViewProps = {
  text: string
  height: number
  color?: string
  ghostColor?: string
  style?: StyleProp<ViewStyle>
}

const digitRects = (char: string, x: number, height: number, index: number): SegmentRect[] => {
  const thickness = height * thicknessRatio
  const digitWidth = height * digitWidthRatio
  const half = height / 2
  const long = half - thickness * longInsetRatio
  const across = digitWidth - thickness * 2 * shortInsetRatio
  const lit = segmentsFor(char)
  const radius = thickness / segmentCornerDivisor
  const frames: Record<string, [number, number, number, number]> = {
    a: [x + thickness * shortInsetRatio, 0, across, thickness],
    b: [x + digitWidth - thickness, thickness * shortInsetRatio, thickness, long],
    c: [x + digitWidth - thickness, half + thickness * lowerInsetRatio, thickness, long],
    d: [x + thickness * shortInsetRatio, height - thickness, across, thickness],
    e: [x, half + thickness * lowerInsetRatio, thickness, long],
    f: [x, thickness * shortInsetRatio, thickness, long],
    g: [x + thickness * shortInsetRatio, half - thickness / 2, across, thickness],
  }

  return segmentNames.map((name) => {
    const frame = frames[name]

    return {
      key: `${index}${name}`,
      x: frame[0],
      y: frame[1],
      width: frame[2],
      height: frame[3],
      radius,
      isLit: lit.includes(name),
    }
  })
}

const colonRects = (x: number, height: number, index: number): SegmentRect[] => {
  const thickness = height * thicknessRatio
  const radius = thickness / colonCornerDivisor

  return [
    { key: `${index}top`, x, y: height * colonTopRatio, width: thickness, height: thickness, radius, isLit: true },
    { key: `${index}bottom`, x, y: height * colonBottomRatio, width: thickness, height: thickness, radius, isLit: true },
  ]
}

const layoutSegments = (text: string, height: number) => {
  const thickness = height * thicknessRatio
  const digitWidth = height * digitWidthRatio
  const gap = height * gapRatio
  const rects: SegmentRect[] = []
  let x = height * startRatio

  Array.from(text).forEach((char, index) => {
    if (char === ':') {
      rects.push(...colonRects(x, height, index))
      x += thickness + gap

      return
    }

    rects.push(...digitRects(char, x, height, index))
    x += digitWidth + gap
  })

  return { rects, width: Math.max(x - gap, 0) }
}

export function SevenSegmentView({ color, ghostColor, height, style, text }: SevenSegmentViewProps) {
  const theme = useTheme()
  const litColor = color ?? theme.color.lcd
  const unlitColor = ghostColor ?? theme.color.lcdGhost
  const layout = layoutSegments(text, height)

  return (
    <View style={[styles.glow, { height, shadowColor: litColor, width: layout.width }, style]}>
      <View style={[styles.digits, { height, width: layout.width }]}>
        {layout.rects.map((rect) => (
          <View
            key={rect.key}
            style={[
              styles.segment,
              {
                backgroundColor: rect.isLit ? litColor : unlitColor,
                borderRadius: rect.radius,
                height: rect.height,
                left: rect.x,
                top: rect.y,
                width: rect.width,
              },
            ]}
          />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  digits: {
    transform: [{ skewX: skewDegrees }],
  },
  glow: {
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 0.55,
    shadowRadius: 3,
  },
  segment: {
    position: 'absolute',
  },
})
