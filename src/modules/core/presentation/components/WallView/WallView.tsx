// React
import { useId } from 'react'
import { StyleSheet, View } from 'react-native'

// UI
import { svgId } from '../../../helpers/svgId/svgId'

// Services
import { wallFor } from '../../../domain/services/themeService/themeService'

// Types
import { WallName } from '../../../domain/types/wallName/wallName'

// Third-Party Libs
import { Defs, RadialGradient, Rect, Stop, Svg } from 'react-native-svg'


const canvasSize = 100
const glowFadeOffset = 0.7

type WallViewProps = {
  name: WallName
}

export function WallView({ name }: WallViewProps) {
  const reactId = useId()
  const wall = wallFor(name)

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: wall.base }]}>
      <Svg
        height="100%"
        preserveAspectRatio="none"
        viewBox={`0 0 ${canvasSize} ${canvasSize}`}
        width="100%"
      >
        <Defs>
          {wall.glows.map((glow, index) => (
            <RadialGradient
              key={svgId(reactId, `glow${index}`)}
              cx={glow.x}
              cy={glow.y}
              gradientUnits="userSpaceOnUse"
              id={svgId(reactId, `glow${index}`)}
              rx={glow.radiusX}
              ry={glow.radiusY}
            >
              <Stop
                offset={0}
                stopColor={glow.color}
                stopOpacity={glow.opacity}
              />

              <Stop
                offset={glowFadeOffset}
                stopColor={glow.color}
                stopOpacity={0}
              />
            </RadialGradient>
          ))}
        </Defs>

        {wall.glows.map((glow, index) => (
          <Rect
            key={svgId(reactId, `rect${index}`)}
            fill={`url(#${svgId(reactId, `glow${index}`)})`}
            height={canvasSize}
            width={canvasSize}
          />
        ))}
      </Svg>
    </View>
  )
}
