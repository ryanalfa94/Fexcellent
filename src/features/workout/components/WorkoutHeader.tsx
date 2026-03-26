import React, { useState, useEffect } from 'react';
import { View, TextInput, Text, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../../core/hooks/useTheme';
import { formatWorkoutDuration } from '../../../core/utils/formatters';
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

export function WorkoutHeader({ name, startedAt, onChangeName, onFinish, onDiscard }: WorkoutHeaderProps) {
  const { colors, typography, spacing, borderRadius } = useTheme();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startedAt]);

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
        <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 2 }]}>
          {formatWorkoutDuration(elapsed)}
        </Text>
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
