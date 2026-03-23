module.exports = {
  useSharedValue: (v) => ({ value: v }),
  useAnimatedProps: (fn) => ({}),
  useAnimatedStyle: (fn) => ({}),
  withTiming: (v) => v,
  withRepeat: (v) => v,
  withSequence: (...args) => args[0],
  withDelay: (_, v) => v,
  Easing: { out: () => null, cubic: null, linear: null },
  createAnimatedComponent: (C) => C,
  default: {
    View: require('react-native').View,
    Text: require('react-native').Text,
  },
};
