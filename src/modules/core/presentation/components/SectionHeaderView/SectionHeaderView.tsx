// React
import { StyleSheet, View } from 'react-native'

// UI
import { H6View } from '../H6View/H6View'
import { LabelView } from '../LabelView/LabelView'
import { PressableView } from '../PressableView/PressableView'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


type SectionHeaderViewProps = {
  title: string
  link?: string
  onLinkPress?: () => void
}

export function SectionHeaderView({ link, onLinkPress, title }: SectionHeaderViewProps) {
  const theme = useTheme()

  return (
    <View style={styles.row}>
      <LabelView style={[styles.title, { color: theme.color.textSecondary }]}>{title}</LabelView>

      {link === undefined
        ? null
        : (
          <PressableView accessibilityLabel={link} onPress={onLinkPress}>
            <H6View style={{ color: theme.color.amber }}>{link}</H6View>
          </PressableView>
        )
      }
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    marginHorizontal: 4,
    marginTop: 4,
  },
  title: {
    textTransform: 'uppercase',
  },
})
