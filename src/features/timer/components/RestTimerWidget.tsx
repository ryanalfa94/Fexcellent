import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../../core/hooks/useTheme';
import { useRestTimer } from '../hooks/useRestTimer';
import { formatTimerDisplay } from '../../../core/utils/formatters';

export function RestTimerWidget() {
  const { colors, typography, spacing, borderRadius, shadows } = useTheme();
  const { timer, remaining, pause, resume, skip, reset } = useRestTimer();
  const router = useRouter();

  if (timer.status === 'idle') return null;

  const isRunning = timer.status === 'running';
  const isFinished = timer.status === 'finished';

  const bgColor = isFinished
    ? colors.success
    : timer.status === 'paused'
    ? colors.warning
    : colors.primary;

  return (
    <View
      style={[
        {
          position: 'absolute',
          bottom: 90,
          left: spacing[4],
          right: spacing[4],
          backgroundColor: bgColor,
          borderRadius: borderRadius.xl,
          padding: spacing[3],
          flexDirection: 'row',
          alignItems: 'center',
          ...shadows.lg,
        },
      ]}
    >
      {/* Timer display — tappable to open full modal */}
      <TouchableOpacity
        style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}
        onPress={() => router.push('/modals/rest-timer')}
      >
        <Text style={[typography.headingLarge, { color: '#fff', marginRight: spacing[2] }]}>
          {isFinished ? 'Done!' : formatTimerDisplay(Math.ceil(remaining))}
        </Text>
        <Text style={[typography.bodySmall, { color: '#ffffff99' }]}>
          {isFinished ? 'Tap to dismiss' : timer.status === 'paused' ? 'Paused' : 'Rest'}
        </Text>
      </TouchableOpacity>

      {/* Quick controls */}
      <View style={{ flexDirection: 'row', gap: spacing[2] }}>
        {!isFinished && (
          <TouchableOpacity
            onPress={isRunning ? pause : resume}
            style={{
              backgroundColor: '#ffffff33',
              borderRadius: borderRadius.full,
              width: 36,
              height: 36,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: '#fff', fontSize: 18 }}>{isRunning ? '⏸' : '▶'}</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={isFinished ? reset : skip}
          style={{
            backgroundColor: '#ffffff33',
            borderRadius: borderRadius.full,
            width: 36,
            height: 36,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: '#fff', fontSize: 16 }}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
