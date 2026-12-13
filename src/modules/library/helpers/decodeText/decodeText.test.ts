// Helpers
import { TextEncoding, decodeText } from './decodeText'


describe('decodeText', () => {
  it('decodes ISO-8859-1', () => {
    expect(decodeText(Uint8Array.of(0x63, 0x61, 0x66, 0xe9), TextEncoding.Latin1)).toBe('café')
  })

  it('decodes UTF-8', () => {
    expect(decodeText(Uint8Array.of(0x63, 0x61, 0x66, 0xc3, 0xa9), TextEncoding.Utf8)).toBe('café')
  })

  it('decodes UTF-16 with a BOM', () => {
    const bytes = Uint8Array.of(0xff, 0xfe, 0x63, 0x00, 0x61, 0x00, 0x66, 0x00, 0xe9, 0x00)

    expect(decodeText(bytes, TextEncoding.Utf16)).toBe('café')
  })

  it('decodes UTF-16BE', () => {
    const bytes = Uint8Array.of(0x00, 0x63, 0x00, 0x61, 0x00, 0x66, 0x00, 0xe9)

    expect(decodeText(bytes, TextEncoding.Utf16Be)).toBe('café')
  })

  it('drops a trailing byte from an odd-length UTF-16 input', () => {
    expect(decodeText(Uint8Array.of(0xff, 0xfe, 0x41, 0x00, 0x42), TextEncoding.Utf16)).toBe('A')
  })
})
