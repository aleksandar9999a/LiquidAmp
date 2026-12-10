// DataSources
import { typeRolesFor } from './typeRolesDataSource'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'


describe('typeRolesDataSource', () => {
  it('sets h1 in SF Pro Display at 24 bold', () => {
    expect(typeRolesFor(GlassMode.Glass).h1).toEqual({
      fontFamily: 'SF Pro Display',
      fontSize: 24,
      fontWeight: '700',
    })
  })

  it('sets h2 in SF Pro Display at 22 bold', () => {
    expect(typeRolesFor(GlassMode.Glass).h2).toEqual({
      fontFamily: 'SF Pro Display',
      fontSize: 22,
      fontWeight: '700',
    })
  })

  it('sets h3 in SF Pro Display at 19 bold', () => {
    expect(typeRolesFor(GlassMode.Glass).h3).toEqual({
      fontFamily: 'SF Pro Display',
      fontSize: 19,
      fontWeight: '700',
    })
  })

  it('sets h4 in SF Pro Display at 16 bold', () => {
    expect(typeRolesFor(GlassMode.Glass).h4).toEqual({
      fontFamily: 'SF Pro Display',
      fontSize: 16,
      fontWeight: '700',
    })
  })

  it('sets h5 in SF Pro Text at 14 semibold', () => {
    expect(typeRolesFor(GlassMode.Glass).h5).toEqual({
      fontFamily: 'SF Pro Text',
      fontSize: 14,
      fontWeight: '600',
    })
  })

  it('sets h6 in SF Pro Text at 13 semibold', () => {
    expect(typeRolesFor(GlassMode.Glass).h6).toEqual({
      fontFamily: 'SF Pro Text',
      fontSize: 13,
      fontWeight: '600',
    })
  })

  it('sets the paragraph in SF Pro Text at 15', () => {
    expect(typeRolesFor(GlassMode.Glass).p).toEqual({
      fontFamily: 'SF Pro Text',
      fontSize: 15,
      fontWeight: '500',
    })
  })

  it('sets small text in SF Pro Text at 12', () => {
    expect(typeRolesFor(GlassMode.Glass).small).toEqual({
      fontFamily: 'SF Pro Text',
      fontSize: 12,
      fontWeight: '500',
    })
  })

  it('sets the span in SF Mono at 13 semibold', () => {
    expect(typeRolesFor(GlassMode.Glass).span).toEqual({
      fontFamily: 'SF Mono',
      fontSize: 13,
      fontWeight: '600',
    })
  })

  it('sets the label in SF Mono at 11 with tracking', () => {
    expect(typeRolesFor(GlassMode.Glass).label).toEqual({
      fontFamily: 'SF Mono',
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1.98,
    })
  })

  it('gives blur its own type roles', () => {
    expect(typeRolesFor(GlassMode.Blur)).not.toBe(typeRolesFor(GlassMode.Glass))
  })

  it('gives solid its own type roles', () => {
    expect(typeRolesFor(GlassMode.Solid)).not.toBe(typeRolesFor(GlassMode.Glass))
  })
})
