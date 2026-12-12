// React
import { StyleSheet, Text } from 'react-native'

// Types
import { MatchRange } from '../../../domain/types/matchRange/matchRange'

// Hooks
import { useTheme } from '../../hooks/useTheme/useTheme'


const defaultMarkFill = 'rgba(255, 176, 32, 0.2)'

type TextPart = {
  key: string
  text: string
  isMatch: boolean
}

type MatchTextViewProps = {
  ranges: readonly MatchRange[]
  text: string
  markColor?: string
  markFill?: string
}

const splitText = (text: string, ranges: readonly MatchRange[]) => {
  const parts: TextPart[] = []
  let cursor = 0

  ranges.forEach((range) => {
    if (range.start > cursor) {
      parts.push({ key: `plain${cursor}`, text: text.slice(cursor, range.start), isMatch: false })
    }

    parts.push({ key: `match${range.start}`, text: text.slice(range.start, range.end), isMatch: true })
    cursor = range.end
  })

  if (cursor < text.length) {
    parts.push({ key: `plain${cursor}`, text: text.slice(cursor), isMatch: false })
  }

  return parts
}

export function MatchTextView({ markColor, markFill = defaultMarkFill, ranges, text }: MatchTextViewProps) {
  const theme = useTheme()
  const parts = splitText(text, ranges)

  return (
    <Text>
      {parts.map((part) => (
        <Text
          key={part.key}
          style={
            part.isMatch
              ? [styles.mark, { backgroundColor: markFill, color: markColor ?? theme.color.amber, textShadowColor: theme.color.amberGlow }]
              : undefined
          }
        >
          {part.text}
        </Text>
      ))}
    </Text>
  )
}

const styles = StyleSheet.create({
  mark: {
    borderRadius: 3,
  },
})
