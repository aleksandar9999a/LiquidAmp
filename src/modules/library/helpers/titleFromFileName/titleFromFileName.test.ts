// Helpers
import { titleFromFileName } from './titleFromFileName'


describe('titleFromFileName', () => {
  it('drops the extension', () => {
    expect(titleFromFileName('Neon Rain.mp3').title).toBe('Neon Rain')
  })

  it('drops a leading track number and a space', () => {
    expect(titleFromFileName('01 Neon Rain.mp3')).toEqual({ title: 'Neon Rain', artist: '' })
  })

  it('drops a leading track number and a dot', () => {
    expect(titleFromFileName('01. Neon Rain.mp3')).toEqual({ title: 'Neon Rain', artist: '' })
  })

  it('drops a leading track number and a dash', () => {
    expect(titleFromFileName('01 - Neon Rain.mp3')).toEqual({ title: 'Neon Rain', artist: '' })
  })

  it('splits the artist and the title on the first dash', () => {
    expect(titleFromFileName('Kilowatt Kids - Neon - Rain.mp3')).toEqual({ title: 'Neon - Rain', artist: 'Kilowatt Kids' })
  })

  it('leaves the artist empty when the name has no separator', () => {
    expect(titleFromFileName('Neon Rain.mp3').artist).toBe('')
  })

  it('keeps a name that is only a number', () => {
    expect(titleFromFileName('01.mp3')).toEqual({ title: '01', artist: '' })
  })
})
