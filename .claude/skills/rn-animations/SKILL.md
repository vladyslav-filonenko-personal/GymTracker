---
name: rn-animations
description: 'Production animation patterns for React Native with Reanimated 4 and react-native-worklets: CSS transitions, CSS animations, shared value animations, layout animations, scroll-driven animations, SVG animations, interpolation, performance tuning and accessibility. Trigger on: Reanimated, useSharedValue, useAnimatedStyle, useAnimatedProps, withSpring, withTiming, withDecay, withRepeat, withSequence, CSS transition, CSS animation, layout animation, FadeIn, SlideIn, ZoomIn, LinearTransition, keyframe, interpolate, scrollTo, useAnimatedScrollHandler, useFrameCallback, scheduleOnRN, runOnJS, SVG animation, animation performance, or any request to animate UI in React Native.'
---

# Animations

Software Mansion's production animation patterns for React Native on Reanimated 4 and the New Architecture.

Load at most one reference file per question. For API signatures and config options, webfetch the documentation pages linked in each reference file.

## Project Context

This project uses `react-native-reanimated ^4.5` and `react-native-worklets ^0.11` with the New Architecture enabled. Skia, WebGPU and Three.js are **not** installed — don't suggest them without asking.

## Critical Rules

- **Don't use `runOnJS`** — deprecated in Reanimated 4 (still exported, slated for removal). Use `scheduleOnRN(fn, ...args)` from `react-native-worklets`. This applies everywhere: scroll handlers, gesture callbacks, `useAnimatedReaction`, `useFrameCallback` and any other worklet context.
- **Don't use `runOnUI`** — use `scheduleOnUI(fn, ...args)` from `react-native-worklets`.

## References

| File | When to read |
| --- | --- |
| `animations.md` | Choosing between CSS transitions, CSS animations and shared value animations; CSS transition/animation patterns and rules; animating text; infinite animation cleanup; `scheduleOnRN` |
| `animation-functions.md` | Gotchas and rules for core hooks (`useSharedValue`, `useAnimatedStyle`, `useAnimatedProps`, `useDerivedValue`); `withSpring` config modes; `withRepeat` and `withClamp` caveats; composing animations |
| `layout-animations.md` | Entering/exiting animation gotchas (`nativeID` conflict, view flattening); layout transitions; keyframe animation rules; list item animations (`itemLayoutAnimation`); shared element transitions |
| `scroll-and-events.md` | Scroll-driven animation patterns (`useAnimatedScrollHandler`, `scrollTo`, `useScrollOffset`); `useAnimatedReaction`; `useFrameCallback`; `measure` rules |
| `svg-animations.md` | Animating SVG elements and paths with Reanimated; `createAnimatedComponent` for SVG; progress arcs; pulsing circles |
| `animations-performance.md` | Performance tuning; 120fps setup; feature flags; FPS drop fixes; simultaneous animation limits; accessibility (`useReducedMotion`, `ReducedMotionConfig`); worklet closure optimization; debug vs release builds |
