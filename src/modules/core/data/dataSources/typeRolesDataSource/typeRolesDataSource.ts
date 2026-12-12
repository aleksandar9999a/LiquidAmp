// React
import { Platform } from 'react-native'

// Types
import { GlassMode } from '../../../domain/types/glassMode/glassMode'
import { TypeRoles } from '../../../domain/types/typeRoles/typeRoles'


// iOS resolves SF Pro and SF Mono only through these system names.
const systemFamily = Platform.select({ ios: 'System', default: 'sans-serif' })
const monoFamily = Platform.select({ ios: 'ui-monospace', default: 'monospace' })

function designTypeRoles(): TypeRoles {
  return {
    h1: {
      fontFamily: systemFamily,
      fontSize: 24,
      fontWeight: '700',
    },
    h2: {
      fontFamily: systemFamily,
      fontSize: 22,
      fontWeight: '700',
    },
    h3: {
      fontFamily: systemFamily,
      fontSize: 19,
      fontWeight: '700',
    },
    h4: {
      fontFamily: systemFamily,
      fontSize: 16,
      fontWeight: '700',
    },
    h5: {
      fontFamily: systemFamily,
      fontSize: 14,
      fontWeight: '600',
    },
    h6: {
      fontFamily: systemFamily,
      fontSize: 13,
      fontWeight: '600',
    },
    p: {
      fontFamily: systemFamily,
      fontSize: 15,
      fontWeight: '500',
    },
    small: {
      fontFamily: systemFamily,
      fontSize: 12,
      fontWeight: '500',
    },
    span: {
      fontFamily: monoFamily,
      fontSize: 13,
      fontWeight: '600',
    },
    label: {
      fontFamily: monoFamily,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1.98,
      textTransform: 'uppercase',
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
