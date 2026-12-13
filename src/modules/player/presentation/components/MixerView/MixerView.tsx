// React
import { StyleSheet, View } from 'react-native'

// Modules
import { LabelView, SliderView, useTheme } from '@/core'


const centeredBalance = 0.5
const meterLocations = [0, 0.7, 0.88, 1] as const

type MixerViewProps = {
  balanceLabel: string
  onVolumeChange: (volume: number) => void
  volume: number
  volumeLabel: string
}

export function MixerView({ balanceLabel, onVolumeChange, volume, volumeLabel }: MixerViewProps) {
  const theme = useTheme()

  return (
    <View style={styles.mix}>
      <View style={styles.volumeGroup}>
        <LabelView style={{ color: theme.color.textSecondary }}>{volumeLabel}</LabelView>

        <SliderView
          accessibilityLabel={volumeLabel}
          fillColors={[theme.color.meterGreen, theme.color.meterYellow, theme.color.meterOrange, theme.color.meterRed]}
          fillLocations={meterLocations}
          fillMode="fixed"
          onChange={onVolumeChange}
          onRelease={onVolumeChange}
          size="mix"
          style={styles.volume}
          value={volume}
        />
      </View>

      <View style={styles.balanceGroup}>
        <LabelView style={{ color: theme.color.textSecondary }}>{balanceLabel}</LabelView>

        <SliderView
          accessibilityLabel={balanceLabel}
          disabled
          fillColors={[theme.color.groove, theme.color.groove]}
          hasCenterMark
          size="mix"
          style={styles.balance}
          value={centeredBalance}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  balance: {
    width: 80,
  },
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
