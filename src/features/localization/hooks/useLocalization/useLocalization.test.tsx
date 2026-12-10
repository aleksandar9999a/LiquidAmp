// DataSources
import { bulgarian } from '../../dataSources/localizationDataSource/bg'
import { english } from '../../dataSources/localizationDataSource/en'
import { clearLocalizationFiles } from '../../dataSources/localizationDataSource/localizationFileMock'
import { setLanguage } from '../../dataSources/localizationDataSource/localizationDataSource'

// Types
import { Language } from '../../types/language/language'

// Third-Party Libs
import { act, renderHook } from '@testing-library/react-native'

// Hooks
import { useLocalization } from './useLocalization'


jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('../../dataSources/localizationDataSource/localizationFileMock')

  return mock.localizationFileModule()
})

describe('useLocalization', () => {
  beforeEach(() => {
    clearLocalizationFiles()
    setLanguage(Language.English)
  })

  it('returns the english play label', async () => {
    const { result } = await renderHook(() => useLocalization())

    expect(result.current.language).toBe(Language.English)
    expect(result.current.dict.play).toBe(english.dict.play)
  })

  it('returns the bulgarian play label when the language changes', async () => {
    const { result } = await renderHook(() => useLocalization())

    await act(() => {
      setLanguage(Language.Bulgarian)
    })

    expect(result.current.language).toBe(Language.Bulgarian)
    expect(result.current.dict.play).toBe(bulgarian.dict.play)
  })
})
