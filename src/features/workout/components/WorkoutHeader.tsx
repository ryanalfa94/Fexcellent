import React, { useState, useEffect } from 'react';
import { View, TextInput, Text, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../../core/hooks/useTheme';
import { formatWorkoutDuration } from '../../../core/utils/formatters';
import { WORKOUT_TYPES } from '../../../core/utils/constants';
import { WorkoutType } from '../types/workout.types';

interface WorkoutHeaderProps {
  name: string;
  type: WorkoutType;
  startedAt: number;
  onChangeName: (name: string) => void;
  onChangeType: (type: WorkoutType) => void;
  onFinish: () => void;
  onDiscard: () => void;
}

export function WorkoutHeader({ name, type, startedAt, onChangeName, onChangeType, onFinish, onDiscard }: WorkoutHeaderProps) {
  const { colors, typography, spacing, borderRadius } = useTheme();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startedAt]);

  const typeLabel = WORKOUT_TYPES.find((t) => t.value === type)?.label ?? type;

  const handleTypePress = () => {
    Alert.alert(
      'Workout Type',
      undefined,
      [
        ...WORKOUT_TYPES.map((t) => ({
          text: t.label,
          onPress: () => onChangeType(t.value as WorkoutType),
        })),
        { text: 'Cancel', style: 'cancel' as const },
      ]
    );
  };

  const handleDiscard = () => {
    Alert.alert(
      'Discard Workout',
      'This workout will be deleted and cannot be recovered.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: onDiscard },
      ]
    );
  };

  return (
    <View
      style={{
        paddingHorizontal: spacing[4],
        paddingVertical: spacing[3],
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        backgroundColor: colors.surface,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing[3],
      }}
    >
      {/* Discard button */}
      <TouchableOpacity
        onPress={handleDiscard}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 4 }}
        style={{
          width: 36, height: 36,
          alignItems: 'center', justifyContent: 'center',
          borderRadius: borderRadius.md,
          backgroundColor: colors.error + '15',
        }}
      >
        <Text style={{ color: colors.error, fontSize: 16 }}>✕</Text>
      </TouchableOpacity>

      <View style={{ flex: 1 }}>
        <TextInput
          value={name}
          onChangeText={onChangeName}
          style={[typography.headingSmall, { color: colors.textPrimary, padding: 0 }]}
          placeholder="Workout name"
          placeholderTextColor={colors.inputPlaceholder}
          returnKeyType="done"
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginTop: 2 }}>
          <TouchableOpacity onPress={handleTypePress} hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}>
            <Text style={[typography.caption, { color: colors.primary, fontWeight: '600' }]}>
              {typeLabel} ▾
            </Text>
          </TouchableOpacity>
          <Text style={[typography.caption, { color: colors.textTertiary }]}>·</Text>
          <Text style={[typography.caption, { color: colors.textTertiary }]}>
            {formatWorkoutDuration(elapsed)}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={onFinish}
        style={{
          paddingVertical: spacing[2],
          paddingHorizontal: spacing[4],
          backgroundColor: colors.success,
          borderRadius: borderRadius.lg,
          minHeight: 44,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text style={[typography.labelMedium, { color: '#fff' }]}>Finish</Text>
      </TouchableOpacity>
    </View>
  );
}
