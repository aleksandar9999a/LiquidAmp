// React
import { useId } from 'react'
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// UI
import { svgId } from '../../../helpers/svgId/svgId'

// Services
import { coverArtFor } from '../../../domain/services/themeService/themeService'

// Third-Party Libs
import { Defs, Ellipse, LinearGradient, RadialGradient, Rect, Stop, Svg } from 'react-native-svg'


const canvasSize = 100
const halfTurnDegrees = 180

type CoverViewProps = {
  seed: string
  style?: StyleProp<ViewStyle>
}

const gradientLine = (angle: number) => {
  const radians = (angle * Math.PI) / halfTurnDegrees
  const reachX = Math.sin(radians) / 2
  const reachY = -Math.cos(radians) / 2

  return {
    x1: 0.5 - reachX,
    x2: 0.5 + reachX,
    y1: 0.5 - reachY,
    y2: 0.5 + reachY,
  }
}

export function CoverView({ seed, style }: CoverViewProps) {
  const reactId = useId()
  const art = coverArtFor(seed)
  const line = gradientLine(art.angle)
  const baseId = svgId(reactId, 'base')

  return (
    <View style={[styles.cover, style]}>
      <Svg
        height="100%"
        preserveAspectRatio="none"
        viewBox={`0 0 ${canvasSize} ${canvasSize}`}
        width="100%"
      >
        <Defs>
          <LinearGradient
            id={baseId}
            x1={line.x1}
            x2={line.x2}
            y1={line.y1}
            y2={line.y2}
          >
            {art.stops.map((stop) => (
              <Stop
                key={`${stop.offset}${stop.color}`}
                offset={stop.offset}
                stopColor={stop.color}
                stopOpacity={stop.opacity}
              />
            ))}
          </LinearGradient>

          {art.shapes.map((shape, index) => (
            <RadialGradient key={svgId(reactId, `shape${index}`)} id={svgId(reactId, `shape${index}`)}>
              {shape.stops.map((stop) => (
                <Stop
                  key={`${stop.offset}${stop.color}`}
                  offset={stop.offset}
                  stopColor={stop.color}
                  stopOpacity={stop.opacity}
                />
              ))}
            </RadialGradient>
          ))}
        </Defs>

        <Rect
          fill={`url(#${baseId})`}
          height={canvasSize}
          width={canvasSize}
        />

        {art.shapes.map((shape, index) => (
          <Ellipse
            key={svgId(reactId, `ellipse${index}`)}
            cx={shape.x}
            cy={shape.y}
            fill={`url(#${svgId(reactId, `shape${index}`)})`}
            rx={shape.radiusX}
            ry={shape.radiusY}
          />
        ))}

        {art.bands.map((band, index) => (
          <Rect
            key={svgId(reactId, `band${index}`)}
            fill={band.color}
            height={band.height}
            transform={`rotate(${band.rotation} ${band.x + band.width / 2} ${band.y + band.height / 2})`}
            width={band.width}
            x={band.x}
            y={band.y}
          />
        ))}
      </Svg>
    </View>
  )
}

const styles = StyleSheet.create({
  cover: {
    borderRadius: 14,
    overflow: 'hidden',
  },
})
