// React
import { StyleProp, ViewStyle } from 'react-native'

// Third-Party Libs
import { SymbolView } from 'expo-symbols'


const androidNameBySymbol = {
  'arrow.up.left.and.arrow.down.right': 'open_in_full',
  'backward.end.fill': 'skip_previous',
  'backward.fill': 'fast_rewind',
  bookmark: 'bookmark',
  'bookmark.fill': 'bookmark',
  'bolt.fill': 'bolt',
  checkmark: 'check',
  'chevron.down': 'keyboard_arrow_down',
  'chevron.left': 'chevron_left',
  'chevron.up': 'keyboard_arrow_up',
  ellipsis: 'more_horiz',
  'folder.badge.plus': 'create_new_folder',
  'forward.end.fill': 'skip_next',
  'forward.fill': 'fast_forward',
  'list.bullet': 'format_list_bulleted',
  'music.note': 'music_note',
  pause: 'pause',
  'pause.fill': 'pause',
  pencil: 'edit',
  'play.fill': 'play_arrow',
  plus: 'add',
  shuffle: 'shuffle',
  'stop.fill': 'stop',
  xmark: 'close',
  'xmark.circle.fill': 'cancel',
} as const

export type SymbolName = keyof typeof androidNameBySymbol

type SymbolIconViewProps = {
  name: SymbolName
  size?: number
  tintColor?: string
  style?: StyleProp<ViewStyle>
}

export function SymbolIconView({ name, size, style, tintColor }: SymbolIconViewProps) {
  return (
    <SymbolView
      name={{ android: androidNameBySymbol[name], ios: name }}
      size={size}
      style={style}
      tintColor={tintColor}
    />
  )
}
