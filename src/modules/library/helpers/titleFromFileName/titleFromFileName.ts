const extensionSeparator = '.'
const artistSeparator = ' - '
const leadingTrackNumber = /^(\d+)(?:\. | - | )(.+)$/

function withoutExtension(name: string) {
  const dot = name.lastIndexOf(extensionSeparator)

  if (dot <= 0) {
    return name
  }

  return name.slice(0, dot)
}

function withoutTrackNumber(name: string) {
  const match = name.match(leadingTrackNumber)
  const remainder = match?.[2]

  if (!remainder) {
    return name
  }

  return remainder
}

export function titleFromFileName(name: string) {
  const stem = withoutTrackNumber(withoutExtension(name))
  const splitAt = stem.indexOf(artistSeparator)

  if (splitAt < 0) {
    return { title: stem, artist: '' }
  }

  return {
    title: stem.slice(splitAt + artistSeparator.length),
    artist: stem.slice(0, splitAt),
  }
}
