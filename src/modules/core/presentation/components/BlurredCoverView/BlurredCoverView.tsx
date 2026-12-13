// React
import { ComponentRef, useRef } from 'react'
import { StyleSheet, View } from 'react-native'

// UI
import { CoverView } from '../CoverView/CoverView'
import { SwapView } from '../SwapView/SwapView'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'

// Third-Party Libs
import { BlurTargetView, BlurView } from 'expo-blur'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


const blurIntensity = 90
const blurReductionFactor = 1

type BlurredCoverViewProps = {
  seed: string
  uri?: string
}

export function BlurredCoverView({ seed, uri }: BlurredCoverViewProps) {
  const theme = useTheme()
  const blurTarget = useRef<ComponentRef<typeof View>>(null)

  // Reduce Transparency keeps the opaque look, so the blurred art drops out.
  if (theme.glassMode === GlassMode.Solid) {
    return null
  }

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
        <SwapView swapKey={uri ?? seed} style={StyleSheet.absoluteFill}>
          <CoverView
            seed={seed}
            style={styles.art}
            uri={uri}
          />
        </SwapView>
      </BlurTargetView>

      <BlurView
        blurMethod="dimezisBlurView"
        blurReductionFactor={blurReductionFactor}
        blurTarget={blurTarget}
        intensity={blurIntensity}
        style={StyleSheet.absoluteFill}
        tint="dark"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  art: {
    borderRadius: 0,
    bottom: -40,
    left: -40,
    opacity: 0.9,
    position: 'absolute',
    right: -40,
    top: -40,
  },
})
