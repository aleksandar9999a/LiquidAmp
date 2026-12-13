// React
import { ReactNode, useEffect, useState } from 'react'
import { AccessibilityInfo, Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'

// Third-Party Libs
import { BlurView } from 'expo-blur'
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


const blurIntensity = 80
const glassAnimationSeconds = 0.35
const blurFallbackFill = 'rgba(24, 24, 32, 0.58)'
const solidFallbackFill = '#1C1D25'

enum Transparency {
  Unknown = 'unknown',
  Reduced = 'reduced',
  Full = 'full',
}

export type GlassSurfaceFill = {
  border: string
  colorScheme: string
  fill: string
  nestedFill: string
}

type GlassSurfaceViewProps = {
  children?: ReactNode
  glassMode?: GlassMode
  surface?: GlassSurfaceFill
  interactive?: boolean
  style?: StyleProp<ViewStyle>
  testID?: string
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

function surfaceKind(glassMode: GlassMode, transparency: Transparency, canUseGlass: boolean) {
  if (glassMode === GlassMode.Solid) {
    return 'solid'
  }

  if (glassMode === GlassMode.Blur) {
    return 'blur'
  }

  if (transparency === Transparency.Reduced) {
    return 'solid'
  }

  if (transparency === Transparency.Full && canUseGlass) {
    return 'glass'
  }

  // GlassView stays unmounted until Reduce Transparency is known.
  return 'blur'
}

function surfaceFill(kind: 'blur' | 'solid', mode: GlassMode, surface: GlassSurfaceFill) {
  if (kind === 'blur' && mode === GlassMode.Blur) {
    return surface.fill
  }

  if (kind === 'solid' && mode === GlassMode.Solid) {
    return surface.fill
  }

  if (kind === 'solid') {
    return solidFallbackFill
  }

  return blurFallbackFill
}

export function GlassSurfaceView({ children, glassMode, interactive = false, style, surface, testID }: GlassSurfaceViewProps) {
  const theme = useTheme()
  const [transparency, setTransparency] = useState(Platform.OS === 'ios' ? Transparency.Unknown : Transparency.Full)

  useEffect(() => {
    // Android has no liquid glass, and the late read was shifting every header.
    if (Platform.OS !== 'ios') {
      return
    }

    let isCurrent = true

    async function readTransparency() {
      try {
        const isReduced = await AccessibilityInfo.isReduceTransparencyEnabled()

        if (!isCurrent) {
          return
        }

        setTransparency(isReduced ? Transparency.Reduced : Transparency.Full)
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
        setTransparency(isReduced ? Transparency.Reduced : Transparency.Full)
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
  const mode = glassMode ?? theme.glassMode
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
    // A blur layer on every control is what makes Android feel late. The wall blurs on its own.
    if (Platform.OS === 'android') {
      return (
        <View style={frameStyle} testID={testID}>
          {children}
        </View>
      )
    }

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
