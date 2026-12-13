// Helpers
import { formatTime } from '../formatTime/formatTime'


const separator = '  ***  '

export function marqueeText(number: number, artist: string, title: string, duration: number) {
  return `${number}. ${artist} - ${title} (${formatTime(duration)})${separator}`.toUpperCase()
}
