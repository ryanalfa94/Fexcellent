import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../../../core/hooks/useTheme';
import { formatTimerDisplay } from '../../../core/utils/formatters';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface TimerRingProps {
  remaining: number;    // current remaining seconds
  duration: number;     // total duration seconds
  status: 'idle' | 'running' | 'paused' | 'finished';
  size?: number;
  strokeWidth?: number;
}

export function TimerRing({
  remaining,
  duration,
  status,
  size = 220,
  strokeWidth = 10,
}: TimerRingProps) {
  const { colors, typography } = useTheme();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const progress = useSharedValue(duration > 0 ? remaining / duration : 1);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    const target = duration > 0 ? remaining / duration : 0;
    progress.value = withTiming(target, { duration: 500, easing: Easing.out(Easing.cubic) });
  }, [remaining, duration, progress]);

  // Pulse animation in final 5 seconds
  useEffect(() => {
    if (status === 'running' && remaining <= 5 && remaining > 0) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.04, { duration: 300 }),
          withTiming(1.0, { duration: 300 })
        ),
        -1
      );
    } else {
      pulseScale.value = withTiming(1, { duration: 150 });
    }
  }, [status, remaining, pulseScale]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const ringColor =
    status === 'finished'
      ? colors.success
      : status === 'paused'
      ? colors.warning
      : remaining <= 10
      ? colors.error
      : colors.primary;

  return (
    <Animated.View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, pulseStyle]}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        {/* Background track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress arc */}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <Text style={[typography.timerDisplay, { color: colors.textPrimary }]}>
        {status === 'idle' ? formatTimerDisplay(duration) : formatTimerDisplay(Math.ceil(remaining))}
      </Text>
      <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 4 }]}>
        {status === 'idle'
          ? 'Ready'
          : status === 'paused'
          ? 'Paused'
          : status === 'finished'
          ? 'Done!'
          : 'Rest'}
      </Text>
    </Animated.View>
  );
}
