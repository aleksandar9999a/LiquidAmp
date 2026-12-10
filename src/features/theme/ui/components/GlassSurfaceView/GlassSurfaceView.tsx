// React
import { ReactNode, useEffect, useState } from 'react'
import { AccessibilityInfo, StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// Third-Party Libs
import { BlurView } from 'expo-blur'
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect'

// Hooks
import { useTheme } from '../../../hooks/useTheme/useTheme'


const blurIntensity = 80
const glassAnimationSeconds = 0.35
const blurFallbackFill = 'rgba(24, 24, 32, 0.58)'
const solidFallbackFill = '#1C1D25'

type GlassModeName = 'glass' | 'blur' | 'solid'
type Transparency = 'unknown' | 'reduced' | 'full'

export type GlassSurfaceFill = {
  border: string
  colorScheme: string
  fill: string
  nestedFill: string
}

type GlassSurfaceViewProps = {
  children?: ReactNode
  glassMode?: string
  surface?: GlassSurfaceFill
  interactive?: boolean
  style?: StyleProp<ViewStyle>
  testID?: string
}

function glassModeName(value: string): GlassModeName {
  if (value === 'blur') {
    return 'blur'
  }

  if (value === 'solid') {
    return 'solid'
  }

  return 'glass'
}

function glassColorScheme(value: string): 'auto' | 'dark' | 'light' {
  if (value === 'light') {
    return 'light'
  }

  if (value === 'auto') {
    return 'auto'
  }

  return 'dark'
}

function surfaceKind(glassMode: GlassModeName, transparency: Transparency, canUseGlass: boolean) {
  if (glassMode === 'solid') {
    return 'solid'
  }

  if (glassMode === 'blur') {
    return 'blur'
  }

  if (transparency === 'reduced') {
    return 'solid'
  }

  if (transparency === 'full' && canUseGlass) {
    return 'glass'
  }

  // GlassView stays unmounted until Reduce Transparency is known.
  return 'blur'
}

function surfaceFill(kind: 'blur' | 'solid', mode: GlassModeName, surface: GlassSurfaceFill) {
  if (mode === kind) {
    return surface.fill
  }

  if (kind === 'solid') {
    return solidFallbackFill
  }

  return blurFallbackFill
}

export function GlassSurfaceView({ children, glassMode, interactive = false, style, surface, testID }: GlassSurfaceViewProps) {
  const theme = useTheme()
  const [transparency, setTransparency] = useState<Transparency>('unknown')

  useEffect(() => {
    let isCurrent = true

    async function readTransparency() {
      try {
        const isReduced = await AccessibilityInfo.isReduceTransparencyEnabled()

        if (!isCurrent) {
          return
        }

        setTransparency(isReduced ? 'reduced' : 'full')
      } catch {
        return
      }
    }

    readTransparency().catch(() => {
      return undefined
    })

    const subscription = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      (isReduced) => {
        setTransparency(isReduced ? 'reduced' : 'full')
      },
    )

    return () => {
      isCurrent = false
      subscription.remove()
    }
  }, [])

  const resolvedSurface = surface ?? {
    border: theme.surface.border,
    colorScheme: theme.surface.colorScheme,
    fill: theme.surface.fill,
    nestedFill: theme.surface.nestedFill,
  }
  const mode = glassModeName(glassMode ?? theme.glassMode)
  const canUseGlass = isGlassEffectAPIAvailable() && isLiquidGlassAvailable()
  const kind = surfaceKind(mode, transparency, canUseGlass)
  const frameStyle = [
    styles.frame,
    { borderColor: resolvedSurface.border },
    kind === 'glass' ? undefined : { backgroundColor: surfaceFill(kind, mode, resolvedSurface) },
    style,
  ]

  if (kind === 'glass') {
    return (
      <GlassView
        colorScheme={glassColorScheme(resolvedSurface.colorScheme)}
        glassEffectStyle={{
          animate: true,
          animationDuration: glassAnimationSeconds,
          style: 'regular',
        }}
        isInteractive={interactive}
        style={frameStyle}
        testID={testID}
      >
        {children}
      </GlassView>
    )
  }

  if (kind === 'blur') {
    return (
      <BlurView
        intensity={blurIntensity}
        style={frameStyle}
        testID={testID}
        tint="dark"
      >
        {children}
      </BlurView>
    )
  }

  return <View style={frameStyle} testID={testID}>{children}</View>
}

const styles = StyleSheet.create({
  frame: {
    borderWidth: 1,
    overflow: 'hidden',
  },
})
