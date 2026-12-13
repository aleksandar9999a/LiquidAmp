const identity = (value: number) => value

const entering = {
  duration() {
    return entering
  },
  reduceMotion() {
    return entering
  },
}

const animated = {
  View: 'Animated.View',
  createAnimatedComponent(component: unknown) {
    return component
  },
}

export function reanimatedModule() {
  return {
    __esModule: true,
    default: animated,
    Easing: {
      bezier: () => identity,
      linear: identity,
      out: () => identity,
      quad: identity,
    },
    FadeIn: entering,
    FadeInDown: entering,
    FadeInLeft: entering,
    FadeInRight: entering,
    FadeInUp: entering,
    FadeOut: entering,
    FadeOutUp: entering,
    LayoutAnimationConfig: 'LayoutAnimationConfig',
    LinearTransition: entering,
    ReduceMotion: {
      Never: 'never',
      System: 'system',
    },
    ZoomIn: entering,
    ZoomOut: entering,
    interpolate: identity,
    useAnimatedStyle: (style: () => unknown) => style,
    useFrameCallback: () => ({
      setActive() {
        return undefined
      },
    }),
    useSharedValue(value: unknown) {
      return {
        value,
        set(next: unknown) {
          return next
        },
      }
    },
    withDelay: (...parts: unknown[]) => parts[1],
    withSequence: (...animations: unknown[]) => animations[0],
    withSpring: identity,
    withTiming: identity,
  }
}
