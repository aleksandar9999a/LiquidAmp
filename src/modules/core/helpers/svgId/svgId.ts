const nonWordPattern = /[^a-zA-Z0-9]/g

// React ids carry symbols that an SVG url(#id) reference cannot match.
export function svgId(reactId: string, part: string) {
  return `svg${reactId.replace(nonWordPattern, '')}${part}`
}
