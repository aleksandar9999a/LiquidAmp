// React
import { useId } from 'react'
import { StyleSheet, View } from 'react-native'

// UI
import { BlurredCoverView } from '../BlurredCoverView/BlurredCoverView'

// Helpers
import { svgId } from '../../../helpers/svgId/svgId'

// Third-Party Libs
import { LinearGradient } from 'expo-linear-gradient'
import { Defs, RadialGradient, Rect, Stop, Svg } from 'react-native-svg'


const wallBase = '#0A0812'
const canvasSize = 100
const shadeColors = ['rgba(10, 8, 18, 0.15)', 'rgba(10, 8, 18, 0.35)', 'rgba(10, 8, 18, 0.85)'] as const
const shadeLocations = [0, 0.45, 0.85] as const
const glowColor = '#2F5BFF'
const glowOpacity = 0.3
const glowFadeOffset = 0.7
const glowCenterX = 50
const glowCenterY = 100
const glowRadiusX = 80
const glowRadiusY = 40

type ArtworkWallViewProps = {
  seed: string
  uri?: string
}

export function ArtworkWallView({ seed, uri }: ArtworkWallViewProps) {
  const glowId = svgId(useId(), 'glow')

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: wallBase }]}>
      <BlurredCoverView seed={seed} uri={uri} />

      <LinearGradient
        colors={shadeColors}
        locations={shadeLocations}
        style={StyleSheet.absoluteFill}
      />

      <Svg
        height="100%"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
        viewBox={`0 0 ${canvasSize} ${canvasSize}`}
        width="100%"
      >
        <Defs>
          <RadialGradient
            cx={glowCenterX}
            cy={glowCenterY}
            gradientUnits="userSpaceOnUse"
            id={glowId}
            rx={glowRadiusX}
            ry={glowRadiusY}
          >
            <Stop
              offset={0}
              stopColor={glowColor}
              stopOpacity={glowOpacity}
            />

            <Stop
              offset={glowFadeOffset}
              stopColor={glowColor}
              stopOpacity={0}
            />
          </RadialGradient>
        </Defs>

        <Rect
          fill={`url(#${glowId})`}
          height={canvasSize}
          width={canvasSize}
        />
      </Svg>
    </View>
  )
}
