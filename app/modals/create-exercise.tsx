import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/core/hooks/useTheme';
import { ExerciseRepository } from '../../src/core/database/repositories/ExerciseRepository';
import { MuscleGroup, Equipment, MovementType } from '../../src/features/workout/types/workout.types';
import { MUSCLE_GROUPS } from '../../src/core/utils/constants';

const exerciseRepo = new ExerciseRepository();

const EQUIPMENT_OPTIONS: { value: Equipment; label: string }[] = [
  { value: 'barbell',    label: 'Barbell'     },
  { value: 'dumbbell',   label: 'Dumbbell'    },
  { value: 'bodyweight', label: 'Bodyweight'  },
  { value: 'machine',    label: 'Machine'     },
  { value: 'cable',      label: 'Cable'       },
  { value: 'kettlebell', label: 'Kettlebell'  },
  { value: 'bands',      label: 'Bands'       },
  { value: 'cardio',     label: 'Cardio'      },
  { value: 'other',      label: 'Other'       },
];

const MOVEMENT_OPTIONS: { value: MovementType; label: string }[] = [
  { value: 'compound',  label: 'Compound'  },
  { value: 'isolation', label: 'Isolation' },
  { value: 'cardio',    label: 'Cardio'    },
  { value: 'other',     label: 'Other'     },
];

function ChipRow<T extends string>({
  options,
  selected,
  onSelect,
}: {
  options: { value: T; label: string }[];
  selected: T | null;
  onSelect: (v: T) => void;
}) {
  const { colors, typography, spacing, borderRadius } = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing[2], paddingVertical: 2 }}>
      {options.map((o) => {
        const active = selected === o.value;
        return (
          <TouchableOpacity
            key={o.value}
            onPress={() => onSelect(o.value)}
            style={{
              paddingVertical: 7,
              paddingHorizontal: spacing[3],
              borderRadius: borderRadius.full,
              backgroundColor: active ? colors.primary : colors.surfaceElevated,
              borderWidth: 1.5,
              borderColor: active ? colors.primary : colors.border,
              minHeight: 36,
              justifyContent: 'center',
            }}
          >
            <Text style={[typography.labelSmall, { color: active ? colors.primaryForeground : colors.textSecondary }]}>
              {o.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

export default function CreateExerciseModal() {
  const router = useRouter();
  const { colors, typography, spacing, borderRadius } = useTheme();

  const [name, setName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | null>(null);
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [movementType, setMovementType] = useState<MovementType>('compound');
  const [isBodyweight, setIsBodyweight] = useState(false);

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter a name for this exercise.');
      return;
    }
    if (!muscleGroup) {
      Alert.alert('Muscle group required', 'Please select a muscle group.');
      return;
    }
    if (!equipment) {
      Alert.alert('Equipment required', 'Please select the equipment needed.');
      return;
    }

    const now = Date.now();
    exerciseRepo.create({
      name: name.trim(),
      muscleGroup,
      equipment,
      movementType,
      isBodyweight: isBodyweight || equipment === 'bodyweight',
      isCustom: true,
      createdAt: now,
    });

    router.back();
  };

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <View style={{ gap: spacing[2] }}>
      <Text style={[typography.labelMedium, { color: colors.textSecondary }]}>{label}</Text>
      {children}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: spacing[5], paddingTop: spacing[3], paddingBottom: spacing[4],
        borderBottomWidth: 1, borderBottomColor: colors.border,
      }}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={[typography.bodyMedium, { color: colors.textSecondary }]}>Cancel</Text>
        </TouchableOpacity>
        <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '700' }]}>
          New Exercise
        </Text>
        <TouchableOpacity onPress={handleSave} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={[typography.bodyMedium, { color: colors.primary, fontWeight: '700' }]}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: spacing[5], gap: spacing[5] }}
      >
        {/* Name */}
        <Field label="EXERCISE NAME">
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Face Pull, Spanish Squat…"
            placeholderTextColor={colors.textTertiary}
            autoFocus
            returnKeyType="done"
            style={[typography.bodyMedium, {
              color: colors.textPrimary,
              backgroundColor: colors.surface,
              borderRadius: borderRadius.lg,
              paddingHorizontal: spacing[4],
              paddingVertical: spacing[3],
              borderWidth: 1,
              borderColor: colors.border,
              minHeight: 48,
            }]}
          />
        </Field>

        {/* Muscle group */}
        <Field label="MUSCLE GROUP">
          <ChipRow
            options={MUSCLE_GROUPS as unknown as { value: MuscleGroup; label: string }[]}
            selected={muscleGroup}
            onSelect={setMuscleGroup}
          />
        </Field>

        {/* Equipment */}
        <Field label="EQUIPMENT">
          <ChipRow
            options={EQUIPMENT_OPTIONS}
            selected={equipment}
            onSelect={(v) => {
              setEquipment(v);
              if (v === 'bodyweight') setIsBodyweight(true);
            }}
          />
        </Field>

        {/* Movement type */}
        <Field label="MOVEMENT TYPE">
          <ChipRow
            options={MOVEMENT_OPTIONS}
            selected={movementType}
            onSelect={setMovementType}
          />
        </Field>

        {/* Bodyweight toggle */}
        <TouchableOpacity
          onPress={() => setIsBodyweight((b) => !b)}
          style={{
            flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
            backgroundColor: colors.surface,
            borderRadius: borderRadius.lg,
            padding: spacing[4],
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <View>
            <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
              Bodyweight exercise
            </Text>
            <Text style={[typography.caption, { color: colors.textTertiary }]}>
              No external weight needed
            </Text>
          </View>
          <View style={{
            width: 44, height: 26, borderRadius: 13,
            backgroundColor: isBodyweight ? colors.primary : colors.surfaceElevated,
            borderWidth: 1, borderColor: isBodyweight ? colors.primary : colors.border,
            justifyContent: 'center',
            paddingHorizontal: 2,
          }}>
            <View style={{
              width: 20, height: 20, borderRadius: 10,
              backgroundColor: '#fff',
              transform: [{ translateX: isBodyweight ? 18 : 0 }],
            }} />
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
