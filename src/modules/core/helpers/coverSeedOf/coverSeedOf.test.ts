// Helpers
import { coverSeedOf } from './coverSeedOf'


const midnightDrive = {
  id: 'midnight-drive',
  title: 'Midnight Drive',
  artist: 'Neon Harbor',
  uri: 'asset://tone-1',
  duration: 6,
}

describe('coverSeedOf', () => {
  it('gives every song of an album the album cover', () => {
    expect(coverSeedOf({ ...midnightDrive, album: 'Harbor Lights' })).toBe('Harbor Lights')
  })

  it('falls back to the song when it has no album', () => {
    expect(coverSeedOf(midnightDrive)).toBe('midnight-drive')
  })
})
