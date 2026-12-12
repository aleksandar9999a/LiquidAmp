export function seekPosition(location: number, width: number, duration: number) {
  if (width <= 0 || duration <= 0) {
    return 0
  }

  const ratio = Math.min(1, Math.max(0, location / width))

  return ratio * duration
}
