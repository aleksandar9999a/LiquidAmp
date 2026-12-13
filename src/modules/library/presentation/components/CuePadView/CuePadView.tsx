// React
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

// Modules
import { CircleButtonView, CoverView, GlassSurfaceView, H4View, LcdPanelView, LedView, PressableView, SevenSegmentView, SmallView, useTheme } from '@/core'

// Third-Party Libs
import { LinearGradient } from 'expo-linear-gradient'
import { SymbolView } from 'expo-symbols'


const digitHeight = 16
const jumpIconSize = 14
const percent = 100
const shadeColors = ['rgba(0, 0, 0, 0.25)', 'rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.35)'] as const
const shadeLocations = [0, 0.35, 1] as const
const positionStart = { x: 0, y: 0.5 }
const positionEnd = { x: 1, y: 0.5 }

type CuePadViewProps = {
  index: number
  isLive: boolean
  jumpLabel: string
  name: string
  onPress: (index: number) => void
  progress: number
  seed: string
  subtitle: string
  timeText: string
  isEditing?: boolean
  style?: StyleProp<ViewStyle>
  uri?: string
}

export function CuePadView({ index, isEditing, isLive, jumpLabel, name, onPress, progress, seed, style, subtitle, timeText, uri }: CuePadViewProps) {
  const theme = useTheme()
  const progressWidth = `${Math.min(1, Math.max(0, progress)) * percent}%` as const

  function handlePress() {
    onPress(index)
  }

  return (
    <PressableView
      accessibilityLabel={`${name}, ${subtitle}, ${timeText}`}
      onPress={handlePress}
      style={[styles.glow, isLive ? { shadowColor: theme.color.amber, shadowOpacity: 0.45 } : undefined, style]}
    >
      <View style={[styles.pad, isLive ? { borderColor: theme.color.amber, borderWidth: 1.5 } : undefined]}>
        <CoverView
          seed={seed}
          style={styles.art}
          uri={uri}
        />

        <LinearGradient
          colors={shadeColors}
          locations={shadeLocations}
          style={StyleSheet.absoluteFill}
        />

        <LcdPanelView style={styles.time}>
          {isLive
            ? (
              <LedView active />
            )
            : null
          }

          <SevenSegmentView height={digitHeight} text={timeText} />
        </LcdPanelView>

        <CircleButtonView
          accessibilityLabel={jumpLabel}
          icon={
            <SymbolView
              name={isEditing ? 'xmark.circle.fill' : 'play.fill'}
              size={jumpIconSize}
              tintColor={theme.color.amber}
            />
          }
          onPress={handlePress}
          size="media"
          style={styles.jump}
        />

        <GlassSurfaceView style={styles.info}>
          <H4View numberOfLines={1}>{name}</H4View>

          <SmallView numberOfLines={1} style={[styles.subtitle, { color: theme.color.textSecondary }]}>{subtitle}</SmallView>

          <View style={styles.position}>
            <LinearGradient
              colors={[theme.color.amberGlow, theme.color.amber]}
              end={positionEnd}
              start={positionStart}
              style={[styles.positionFill, { width: progressWidth }]}
            />

            <View style={[styles.positionDot, { backgroundColor: theme.color.amber, left: progressWidth, shadowColor: theme.color.amber }]} />
          </View>
        </GlassSurfaceView>
      </View>
    </PressableView>
  )
}

const styles = StyleSheet.create({
  art: {
    borderRadius: 0,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  glow: {
    borderRadius: 26,
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 0,
    shadowRadius: 14,
  },
  info: {
    borderRadius: 20,
    bottom: 6,
    left: 6,
    paddingBottom: 12,
    paddingHorizontal: 12,
    paddingTop: 10,
    position: 'absolute',
    right: 6,
  },
  jump: {
    position: 'absolute',
    right: 8,
    top: 8,
  },
  pad: {
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 26,
    borderWidth: 1,
    height: 190,
    overflow: 'hidden',
  },
  position: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    height: 3,
    marginTop: 10,
  },
  positionDot: {
    borderRadius: 4.5,
    height: 9,
    marginLeft: -4.5,
    position: 'absolute',
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    top: -3,
    width: 9,
  },
  positionFill: {
    borderRadius: 2,
    bottom: 0,
    left: 0,
    position: 'absolute',
    top: 0,
  },
  subtitle: {
    marginTop: 1,
  },
  time: {
    alignItems: 'center',
    borderRadius: 9,
    flexDirection: 'row',
    gap: 6,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 6,
    position: 'absolute',
    top: 10,
  },
})
