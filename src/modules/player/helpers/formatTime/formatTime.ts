const secondsPerMinute = 60
const paddedSecond = 10

export function formatTime(seconds: number) {
  const total = Math.max(0, Math.floor(seconds))
  const minutes = Math.floor(total / secondsPerMinute)
  const remain = total % secondsPerMinute
  const padded = remain < paddedSecond ? `0${remain}` : `${remain}`

  return `${minutes}:${padded}`
}
