// React
import { StyleSheet, View } from 'react-native'

// Modules
import { LabelView, SliderView, useTheme } from '@/core'


const meterLocations = [0, 0.7, 0.88, 1] as const

type MixerViewProps = {
  onVolumeChange: (volume: number) => void
  onVolumePreview: (volume: number) => void
  volume: number
  volumeLabel: string
}

export function MixerView({ onVolumeChange, onVolumePreview, volume, volumeLabel }: MixerViewProps) {
  const theme = useTheme()

  function handleCancel() {
    onVolumePreview(volume)
  }

  return (
    <View style={styles.mix}>
      <View style={styles.volumeGroup}>
        <LabelView style={{ color: theme.color.textSecondary }}>{volumeLabel}</LabelView>

        <SliderView
          accessibilityLabel={volumeLabel}
          fillColors={[theme.color.meterGreen, theme.color.meterYellow, theme.color.meterOrange, theme.color.meterRed]}
          fillLocations={meterLocations}
          fillMode="fixed"
          onCancel={handleCancel}
          onChange={onVolumePreview}
          onRelease={onVolumeChange}
          size="mix"
          style={styles.volume}
          value={volume}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  balanceGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  mix: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 28,
    marginHorizontal: 6,
    marginTop: 2,
  },
  volume: {
    flex: 1,
  },
  volumeGroup: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 10,
  },
})
