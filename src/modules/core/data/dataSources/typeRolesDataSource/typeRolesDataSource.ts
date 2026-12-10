// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'
import { TypeRoles } from '../../../domain/types/typeRoles/typeRoles'


function designTypeRoles(): TypeRoles {
  return {
    h1: {
      fontFamily: 'SF Pro Display',
      fontSize: 24,
      fontWeight: '700',
    },
    h2: {
      fontFamily: 'SF Pro Display',
      fontSize: 22,
      fontWeight: '700',
    },
    h3: {
      fontFamily: 'SF Pro Display',
      fontSize: 19,
      fontWeight: '700',
    },
    h4: {
      fontFamily: 'SF Pro Display',
      fontSize: 16,
      fontWeight: '700',
    },
    h5: {
      fontFamily: 'SF Pro Text',
      fontSize: 14,
      fontWeight: '600',
    },
    h6: {
      fontFamily: 'SF Pro Text',
      fontSize: 13,
      fontWeight: '600',
    },
    p: {
      fontFamily: 'SF Pro Text',
      fontSize: 15,
      fontWeight: '500',
    },
    small: {
      fontFamily: 'SF Pro Text',
      fontSize: 12,
      fontWeight: '500',
    },
    span: {
      fontFamily: 'SF Mono',
      fontSize: 13,
      fontWeight: '600',
    },
    label: {
      fontFamily: 'SF Mono',
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1.98,
    },
  }
}

const typeRolesByMode: Record<GlassMode, TypeRoles> = {
  [GlassMode.Glass]: designTypeRoles(),
  [GlassMode.Blur]: designTypeRoles(),
  [GlassMode.Solid]: designTypeRoles(),
}

export function typeRolesFor(mode: GlassMode) {
  return typeRolesByMode[mode]
}
