const secondsPerMinute = 60
const digits = 2

export function padTime(seconds: number) {
  const total = Math.max(0, Math.floor(seconds))
  const minutes = `${Math.floor(total / secondsPerMinute)}`.padStart(digits, '0')
  const remain = `${total % secondsPerMinute}`.padStart(digits, '0')

  return `${minutes}:${remain}`
}
