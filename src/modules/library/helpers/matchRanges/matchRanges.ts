// Modules
import { MatchRange } from '@/core'


const markPattern = /\p{M}/gu

const fold = (text: string) => {
  return text.normalize('NFD').replace(markPattern, '').toLowerCase()
}

export function matchRanges(text: string, query: string): MatchRange[] {
  const needle = fold(query.trim())

  if (needle.length === 0) {
    return []
  }

  const origins: number[] = []
  let haystack = ''

  for (let index = 0; index < text.length; index += 1) {
    const folded = fold(text[index])

    for (let part = 0; part < folded.length; part += 1) {
      haystack += folded[part]
      origins.push(index)
    }
  }

  const ranges: MatchRange[] = []
  let found = haystack.indexOf(needle)

  while (found !== -1) {
    ranges.push({ start: origins[found], end: origins[found + needle.length - 1] + 1 })
    found = haystack.indexOf(needle, found + needle.length)
  }

  return ranges
}
