// React
import { useId } from 'react'

// Modules
import { svgId, useTheme } from '@/core'

// Third-Party Libs
import { Defs, G, LinearGradient, Mask, Pattern, Rect, Stop, Svg } from 'react-native-svg'


const peakThreshold = 0.02
const peakHeight = 1.5
const peakColor = 'rgba(235, 240, 255, 0.85)'
const ghostColor = 'rgba(60, 255, 107, 0.06)'
const meterOffsets = [0, 0.55, 0.8, 1]

const metricsBySize = {
  deck: {
    block: 3,
    gap: 2,
  },
  mini: {
    block: 2,
    gap: 1.5,
  },
} as const

type SpectrumSize = keyof typeof metricsBySize

type SpectrumBarsViewProps = {
  height: number
  levels: number[]
  peaks: number[]
  width: number
  size?: SpectrumSize
}

export function SpectrumBarsView({ height, levels, peaks, size = 'deck', width }: SpectrumBarsViewProps) {
  const theme = useTheme()
  const reactId = useId()
  const metrics = metricsBySize[size]
  const barCount = levels.length
  const barWidth = barCount > 0 ? (width - metrics.gap * (barCount - 1)) / barCount : 0
  const blockStep = metrics.block + 1
  const meterId = svgId(reactId, 'meter')
  const blocksId = svgId(reactId, 'blocks')
  const maskId = svgId(reactId, 'mask')
  const meterColors = [theme.color.meterGreen, theme.color.meterYellow, theme.color.meterOrange, theme.color.meterRed]

  return (
    <Svg height={height} width={width}>
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={meterId}
          x1={0}
          x2={0}
          y1={height}
          y2={0}
        >
          {meterOffsets.map((offset, index) => (
            <Stop key={offset} offset={offset} stopColor={meterColors[index]} />
          ))}
        </LinearGradient>

        <Pattern
          height={blockStep}
          id={blocksId}
          patternUnits="userSpaceOnUse"
          width={width}
          y={height % blockStep}
        >
          <Rect
            fill="#FFFFFF"
            height={metrics.block}
            width={width}
            y={1}
          />
        </Pattern>

        <Mask id={maskId}>
          <Rect
            fill={`url(#${blocksId})`}
            height={height}
            width={width}
          />
        </Mask>
      </Defs>

      <G mask={`url(#${maskId})`}>
        {levels.map((level, index) => (
          <Rect
            key={`ghost${index}`}
            fill={ghostColor}
            height={height}
            width={barWidth}
            x={index * (barWidth + metrics.gap)}
          />
        ))}

        {levels.map((level, index) => (
          <Rect
            key={`bar${index}`}
            fill={`url(#${meterId})`}
            height={level * height}
            width={barWidth}
            x={index * (barWidth + metrics.gap)}
            y={height - level * height}
          />
        ))}
      </G>

      {peaks.map((peak, index) => (
        <Rect
          key={`peak${index}`}
          fill={peakColor}
          height={peakHeight}
          opacity={peak > peakThreshold ? 1 : 0}
          width={barWidth}
          x={index * (barWidth + metrics.gap)}
          y={height - peak * height - peakHeight}
        />
      ))}
    </Svg>
  )
}
