import { GlassMode } from '../../types/glassMode/glassMode'
import { TypeRoles } from '../../types/typeRoles/typeRoles'


const displayFamily = 'SF Pro Display'
const textFamily = 'SF Pro Text'
const monoFamily = 'SF Mono'

const titleSize = 22
const bodySize = 15
const lcdSize = 13
const brandSize = 11
const brandTrackingEm = 0.3

const titleWeight = '700'
const bodyWeight = '500'
const lcdWeight = '600'
const brandWeight = '700'

function designTypeRoles(): TypeRoles {
  return {
    title: {
      fontFamily: displayFamily,
      fontSize: titleSize,
      fontWeight: titleWeight,
    },
    body: {
      fontFamily: textFamily,
      fontSize: bodySize,
      fontWeight: bodyWeight,
    },
    lcd: {
      fontFamily: monoFamily,
      fontSize: lcdSize,
      fontWeight: lcdWeight,
    },
    brand: {
      fontFamily: monoFamily,
      fontSize: brandSize,
      fontWeight: brandWeight,
      letterSpacing: brandSize * brandTrackingEm,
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
