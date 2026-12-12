// DataSources
import { bulgarian } from '../../../data/dataSources/localizationDataSource/bg'
import { english } from '../../../data/dataSources/localizationDataSource/en'
import { clearLocalizationFiles } from '../../../data/dataSources/localizationDataSource/localizationFileMock'

// Services
import { setLanguage } from '../../../domain/services/localizationService/localizationService'

// Types
import { Language } from '../../../domain/types/language/language'

// Third-Party Libs
import { act, renderHook } from '@testing-library/react-native'

// Hooks
import { useLocalization } from './useLocalization'


jest.mock('expo-file-system', () => {
  const mock = jest.requireActual('../../../data/dataSources/localizationDataSource/localizationFileMock')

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

  it('lists english and bulgarian', async () => {
    const { result } = await renderHook(() => useLocalization())

    expect(result.current.languages.map((option) => option.code)).toEqual([Language.English, Language.Bulgarian])
  })

  it('switches the copy when the hook sets the language', async () => {
    const { result } = await renderHook(() => useLocalization())

    await act(() => {
      result.current.setLanguage(Language.Bulgarian)
    })

    expect(result.current.dict.play).toBe(bulgarian.dict.play)
  })
})
