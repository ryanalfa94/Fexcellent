import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../src/core/hooks/useTheme';
import { TimerRing } from '../../src/features/timer/components/TimerRing';
import { useRestTimer } from '../../src/features/timer/hooks/useRestTimer';

const PRESETS = [
  { label: '1:00', seconds: 60 },
  { label: '1:30', seconds: 90 },
  { label: '2:00', seconds: 120 },
  { label: '3:00', seconds: 180 },
];

export default function TimerTab() {
  const { colors, typography, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { timer, remaining, start, pause, resume, reset, skip, adjust } = useRestTimer();

  const isRunning = timer.status === 'running';
  const isIdle = timer.status === 'idle';
  const isFinished = timer.status === 'finished';
  const isActive = !isIdle && !isFinished;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'space-around', paddingTop: insets.top + spacing[4], paddingBottom: spacing[6] }}>

        {/* Header */}
        <View style={{ alignItems: 'center' }}>
          <Text style={[typography.displaySmall, { color: colors.textPrimary, fontWeight: '700' }]}>
            Rest Timer
          </Text>
          {isFinished && (
            <Text style={[typography.bodySmall, { color: colors.primary, marginTop: 4 }]}>
              Time to go!
            </Text>
          )}
          {isActive && (
            <Text style={[typography.bodySmall, { color: colors.textTertiary, marginTop: 4 }]}>
              {isRunning ? 'Resting…' : 'Paused'}
            </Text>
          )}
        </View>

        {/* Ring */}
        <TimerRing
          remaining={remaining}
          duration={timer.duration}
          status={timer.status}
          size={240}
          strokeWidth={12}
        />

        {/* Controls */}
        <View style={{ alignItems: 'center', gap: spacing[4], width: '100%', paddingHorizontal: spacing[6] }}>

          {/* Adjust row — only show while active */}
          {isActive && (
            <View style={{ flexDirection: 'row', gap: spacing[3] }}>
              {[
                { label: '-15s', delta: -15 },
                { label: '+15s', delta: 15 },
                { label: '+30s', delta: 30 },
              ].map(({ label, delta }) => (
                <TouchableOpacity
                  key={label}
                  onPress={() => adjust(delta)}
                  style={{
                    flex: 1,
                    paddingVertical: spacing[3],
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: colors.border,
                    backgroundColor: colors.surface,
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: 44,
                  }}
                >
                  <Text style={[typography.labelMedium, { color: colors.textSecondary }]}>{label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Main action button row */}
          <View style={{ flexDirection: 'row', gap: spacing[4], alignItems: 'center' }}>
            {isFinished ? (
              <TouchableOpacity
                onPress={reset}
                style={{
                  paddingVertical: spacing[4],
                  paddingHorizontal: spacing[10],
                  borderRadius: 100,
                  backgroundColor: colors.primary,
                  minHeight: 56,
                  justifyContent: 'center',
                }}
              >
                <Text style={[typography.labelLarge, { color: colors.primaryForeground, fontWeight: '700' }]}>
                  Restart
                </Text>
              </TouchableOpacity>
            ) : (
              <>
                {/* Play / Pause */}
                <TouchableOpacity
                  onPress={isIdle ? () => start(timer.duration) : isRunning ? pause : resume}
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 36,
                    backgroundColor: colors.primary,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 28, color: colors.primaryForeground }}>
                    {isRunning ? '⏸' : '▶'}
                  </Text>
                </TouchableOpacity>

                {/* Skip — only while active */}
                {isActive && (
                  <TouchableOpacity
                    onPress={skip}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                      paddingVertical: spacing[3],
                      paddingHorizontal: spacing[5],
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: colors.border,
                      backgroundColor: colors.surface,
                      minHeight: 48,
                    }}
                  >
                    <Text style={{ fontSize: 16 }}>⏭</Text>
                    <Text style={[typography.labelMedium, { color: colors.textSecondary }]}>Skip</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </View>

        {/* Presets */}
        <View style={{ width: '100%', paddingHorizontal: spacing[6] }}>
          <Text style={[typography.labelMedium, { color: colors.textTertiary, marginBottom: spacing[3] }]}>
            Presets
          </Text>
          <View style={{ flexDirection: 'row', gap: spacing[3] }}>
            {PRESETS.map(({ label, seconds }) => {
              const active = timer.duration === seconds && isActive;
              return (
                <TouchableOpacity
                  key={label}
                  onPress={() => start(seconds)}
                  style={{
                    flex: 1,
                    paddingVertical: spacing[3],
                    borderRadius: 12,
                    backgroundColor: active ? colors.primary + '20' : colors.surface,
                    borderWidth: 1,
                    borderColor: active ? colors.primary : colors.border,
                    alignItems: 'center',
                    minHeight: 48,
                    justifyContent: 'center',
                  }}
                >
                  <Text style={[typography.labelMedium, { color: active ? colors.primary : colors.textSecondary }]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

      </View>
    </View>
  );
}
