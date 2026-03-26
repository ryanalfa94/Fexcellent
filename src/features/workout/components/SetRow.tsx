import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, TextInput, ViewStyle } from 'react-native';
import { useTheme } from '../../../core/hooks/useTheme';
import { WorkoutSet } from '../types/workout.types';
import { SetTypeChip, nextSetType } from './SetTypeChip';

interface SetRowProps {
  set: WorkoutSet;
  position: number;
  onComplete: () => void;
  onUncomplete: () => void;
  onUpdateReps: (reps: number) => void;
  onUpdateWeight: (weight: number) => void;
  onUpdateSetType: (type: WorkoutSet['setType']) => void;
  onDelete: () => void;
}

export function SetRow({
  set,
  position,
  onComplete,
  onUncomplete,
  onUpdateReps,
  onUpdateWeight,
  onUpdateSetType,
  onDelete,
}: SetRowProps) {
  const { colors, typography, spacing, borderRadius } = useTheme();
  const repsRef = useRef<TextInput>(null);
  const weightRef = useRef<TextInput>(null);

  const isComplete = set.isComplete;

  const cellStyle: ViewStyle = {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    minWidth: 44,
  };

  const isWarmup = set.setType === 'warmup';
  const isFailure = set.setType === 'failure';

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing[2],
        paddingVertical: spacing[1],
        borderRadius: borderRadius.md,
        backgroundColor: isComplete
          ? colors.success + '12'
          : isWarmup
          ? colors.textTertiary + '08'
          : 'transparent',
        opacity: isWarmup && !isComplete ? 0.75 : 1,
        gap: spacing[2],
      }}
    >
      {/* Delete button */}
      <TouchableOpacity
        onPress={onDelete}
        style={{ width: 28, height: 28, alignItems: 'center', justifyContent: 'center' }}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 4 }}
      >
        <Text style={{ color: colors.textTertiary, fontSize: 18, lineHeight: 20 }}>×</Text>
      </TouchableOpacity>

      {/* Set type chip — tap to cycle, long-press to pick */}
      <SetTypeChip
        type={set.setType}
        onPress={() => onUpdateSetType(nextSetType(set.setType))}
        onSelectType={onUpdateSetType}
      />

      {/* Weight input */}
      <View style={{ flex: 1 }}>
        <TextInput
          ref={weightRef}
          defaultValue={set.weight !== undefined ? String(set.weight) : ''}
          placeholder="0"
          placeholderTextColor={colors.inputPlaceholder}
          keyboardType="decimal-pad"
          returnKeyType="next"
          onSubmitEditing={() => repsRef.current?.focus()}
          onEndEditing={(e) => {
            const val = parseFloat(e.nativeEvent.text);
            if (!isNaN(val)) onUpdateWeight(val);
          }}
          style={[
            typography.bodyMedium,
            {
              color: colors.inputText,
              backgroundColor: colors.inputBackground,
              borderRadius: borderRadius.sm,
              paddingHorizontal: spacing[2],
              paddingVertical: spacing[1],
              textAlign: 'center',
              minHeight: 36,
            },
          ]}
        />
      </View>

      {/* Reps input */}
      <View style={{ flex: 1 }}>
        <TextInput
          ref={repsRef}
          defaultValue={set.reps !== undefined ? String(set.reps) : ''}
          placeholder={isFailure ? 'MAX' : 'reps'}
          placeholderTextColor={colors.inputPlaceholder}
          keyboardType="number-pad"
          returnKeyType="done"
          onEndEditing={(e) => {
            const val = parseInt(e.nativeEvent.text, 10);
            if (!isNaN(val)) onUpdateReps(val);
          }}
          style={[
            typography.bodyMedium,
            {
              color: colors.inputText,
              backgroundColor: colors.inputBackground,
              borderRadius: borderRadius.sm,
              paddingHorizontal: spacing[2],
              paddingVertical: spacing[1],
              textAlign: 'center',
              minHeight: 36,
            },
          ]}
        />
      </View>

      {/* Complete checkmark */}
      <TouchableOpacity
        onPress={isComplete ? onUncomplete : onComplete}
        style={[
          cellStyle,
          {
            width: 44,
            height: 44,
            borderRadius: borderRadius.md,
            backgroundColor: isComplete ? colors.success : colors.inputBackground,
            borderWidth: isComplete ? 0 : 1.5,
            borderColor: colors.border,
          },
        ]}
      >
        {isComplete && (
          <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>✓</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}
