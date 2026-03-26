import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../src/core/ui/layout/Screen';
import { useTheme } from '../../src/core/hooks/useTheme';
import { TimerRing } from '../../src/features/timer/components/TimerRing';
import { TimerPresets } from '../../src/features/timer/components/TimerPresets';
import { useRestTimer } from '../../src/features/timer/hooks/useRestTimer';
import { ms } from '../../src/core/utils/responsive';

export default function RestTimerModal() {
  const { colors, typography, spacing } = useTheme();
  const router = useRouter();
  const { timer, remaining, start, pause, resume, reset, skip, adjust } = useRestTimer();

  const isRunning = timer.status === 'running';
  const isIdle = timer.status === 'idle';
  const isFinished = timer.status === 'finished';

  return (
    <Screen style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing[4] }}>
        <Text style={[typography.headingSmall, { color: colors.textPrimary }]}>Rest Timer</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{
            width: ms(32), height: ms(32), borderRadius: ms(16),
            backgroundColor: colors.surface,
            borderWidth: 1, borderColor: colors.border,
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Text style={{ color: colors.textSecondary, fontSize: 16, fontWeight: '600' }}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* Ring */}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing[8] }}>
        <TimerRing
          remaining={remaining}
          duration={timer.duration}
          status={timer.status}
        />

        {/* Adjust buttons */}
        {!isIdle && !isFinished && (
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
                  paddingVertical: spacing[2],
                  paddingHorizontal: spacing[4],
                  borderRadius: 100,
                  borderWidth: 1.5,
                  borderColor: colors.border,
                  minHeight: 44,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text style={[typography.labelMedium, { color: colors.textSecondary }]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Main controls */}
        <View style={{ flexDirection: 'row', gap: spacing[4], alignItems: 'center' }}>
          {isIdle ? (
            <TouchableOpacity
              onPress={() => start(timer.duration)}
              style={{
                width: ms(72),
                height: ms(72),
                borderRadius: ms(36),
                backgroundColor: colors.primary,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: '#fff', fontSize: 28 }}>▶</Text>
            </TouchableOpacity>
          ) : isFinished ? (
            <TouchableOpacity
              onPress={reset}
              style={{
                paddingVertical: spacing[3],
                paddingHorizontal: spacing[8],
                borderRadius: 100,
                backgroundColor: colors.primary,
                minHeight: 48,
                justifyContent: 'center',
              }}
            >
              <Text style={[typography.labelLarge, { color: '#fff' }]}>Restart</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity
                onPress={reset}
                style={{
                  width: ms(56),
                  height: ms(56),
                  borderRadius: ms(28),
                  borderWidth: 1.5,
                  borderColor: colors.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: colors.textSecondary, fontSize: 20 }}>↺</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={isRunning ? pause : resume}
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 36,
                  backgroundColor: colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: '#fff', fontSize: 28 }}>{isRunning ? '⏸' : '▶'}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={skip}
                style={{
                  width: ms(56),
                  height: ms(56),
                  borderRadius: ms(28),
                  borderWidth: 1.5,
                  borderColor: colors.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: colors.textSecondary, fontSize: 20 }}>⏭</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Presets */}
        <View style={{ paddingHorizontal: spacing[4], width: '100%' }}>
          <Text style={[typography.labelMedium, { color: colors.textSecondary, marginBottom: spacing[3], textAlign: 'center' }]}>
            Presets
          </Text>
          <TimerPresets
            onSelect={(seconds) => start(seconds)}
            selected={isIdle ? timer.duration : undefined}
          />
        </View>
      </View>
    </Screen>
  );
}
