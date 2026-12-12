// DataSources
import { typeRolesFor } from './typeRolesDataSource'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'


describe('typeRolesDataSource', () => {
  it('sets h1 in the system font at 24 bold', () => {
    expect(typeRolesFor(GlassMode.Glass).h1).toEqual({
      fontFamily: 'System',
      fontSize: 24,
      fontWeight: '700',
    })
  })

  it('sets h2 in the system font at 22 bold', () => {
    expect(typeRolesFor(GlassMode.Glass).h2).toEqual({
      fontFamily: 'System',
      fontSize: 22,
      fontWeight: '700',
    })
  })

  it('sets h3 in the system font at 19 bold', () => {
    expect(typeRolesFor(GlassMode.Glass).h3).toEqual({
      fontFamily: 'System',
      fontSize: 19,
      fontWeight: '700',
    })
  })

  it('sets h4 in the system font at 16 bold', () => {
    expect(typeRolesFor(GlassMode.Glass).h4).toEqual({
      fontFamily: 'System',
      fontSize: 16,
      fontWeight: '700',
    })
  })

  it('sets h5 in the system font at 14 semibold', () => {
    expect(typeRolesFor(GlassMode.Glass).h5).toEqual({
      fontFamily: 'System',
      fontSize: 14,
      fontWeight: '600',
    })
  })

  it('sets h6 in the system font at 13 semibold', () => {
    expect(typeRolesFor(GlassMode.Glass).h6).toEqual({
      fontFamily: 'System',
      fontSize: 13,
      fontWeight: '600',
    })
  })

  it('sets the paragraph in the system font at 15', () => {
    expect(typeRolesFor(GlassMode.Glass).p).toEqual({
      fontFamily: 'System',
      fontSize: 15,
      fontWeight: '500',
    })
  })

  it('sets small text in the system font at 12', () => {
    expect(typeRolesFor(GlassMode.Glass).small).toEqual({
      fontFamily: 'System',
      fontSize: 12,
      fontWeight: '500',
    })
  })

  it('sets the span in the monospaced system font at 13 semibold', () => {
    expect(typeRolesFor(GlassMode.Glass).span).toEqual({
      fontFamily: 'ui-monospace',
      fontSize: 13,
      fontWeight: '600',
    })
  })

  it('sets the label in capitals with tracking', () => {
    expect(typeRolesFor(GlassMode.Glass).label).toEqual({
      fontFamily: 'ui-monospace',
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1.98,
      textTransform: 'uppercase',
    })
  })

  it('gives blur its own type roles', () => {
    expect(typeRolesFor(GlassMode.Blur)).not.toBe(typeRolesFor(GlassMode.Glass))
  })

  it('gives solid its own type roles', () => {
    expect(typeRolesFor(GlassMode.Solid)).not.toBe(typeRolesFor(GlassMode.Glass))
  })
})
