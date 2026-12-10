import { GlassMode } from '../../types/glassMode/glassMode'

import { typeRolesFor } from './typeRolesDataSource'


const brandTrackingEm = 0.3

describe('typeRolesDataSource', () => {
  it('sets the title in SF Pro Display at 22 bold', () => {
    expect(typeRolesFor(GlassMode.Glass).title).toEqual({
      fontFamily: 'SF Pro Display',
      fontSize: 22,
      fontWeight: '700',
    })
  })

  it('sets the body in SF Pro Text at 15', () => {
    expect(typeRolesFor(GlassMode.Glass).body).toEqual({
      fontFamily: 'SF Pro Text',
      fontSize: 15,
      fontWeight: '500',
    })
  })

  it('sets the LCD line in SF Mono at 13', () => {
    expect(typeRolesFor(GlassMode.Glass).lcd).toEqual({
      fontFamily: 'SF Mono',
      fontSize: 13,
      fontWeight: '600',
    })
  })

  it('sets the brand mark in SF Mono at 11 with wide tracking', () => {
    expect(typeRolesFor(GlassMode.Glass).brand.fontFamily).toBe('SF Mono')
    expect(typeRolesFor(GlassMode.Glass).brand.fontSize).toBe(11)
    expect(typeRolesFor(GlassMode.Glass).brand.letterSpacing).toBe(11 * brandTrackingEm)
  })

  it('gives blur its own type roles', () => {
    expect(typeRolesFor(GlassMode.Blur)).not.toBe(typeRolesFor(GlassMode.Glass))
  })
})
