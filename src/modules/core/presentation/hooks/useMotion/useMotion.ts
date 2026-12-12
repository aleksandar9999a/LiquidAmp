// React
import { useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'

// Services
import { motionFor } from '../../../domain/services/themeService/themeService'


export function useMotion() {
  const [isReduced, setIsReduced] = useState(false)

  useEffect(() => {
    let isCurrent = true

    async function readReduceMotion() {
      try {
        const isEnabled = await AccessibilityInfo.isReduceMotionEnabled()

        if (isCurrent) {
          setIsReduced(isEnabled)
        }
      } catch {
        return
      }
    }

    readReduceMotion().catch(() => {
      return undefined
    })

    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setIsReduced)

    return () => {
      isCurrent = false
      subscription.remove()
    }
  }, [])

  return motionFor(isReduced)
}
