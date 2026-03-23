import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  SafeAreaView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, FlatList,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Exercise } from '../../src/features/workout/types/workout.types';
import { ExerciseRepository } from '../../src/core/database/repositories/ExerciseRepository';
import { TemplateRepository } from '../../src/core/database/repositories/TemplateRepository';

const exerciseRepo = new ExerciseRepository();
const templateRepo = new TemplateRepository();

const API_KEY_STORAGE = '@flexcellent/anthropic_key';

interface RoutineExercise {
  exerciseId: number;
  name: string;
  sets: number;
  reps: string;
  weight: string;
}

export default function CreateRoutineModal() {
  const router = useRouter();
  const { colors, typography, spacing, borderRadius } = useTheme();

  const [routineName, setRoutineName] = useState('');
  const [exercises, setExercises] = useState<RoutineExercise[]>([]);

  // Exercise search panel
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const allExercises = useMemo(() => exerciseRepo.findAll(), []);
  const filteredExercises = useMemo(() =>
    searchQuery.trim()
      ? allExercises.filter((e) => e.name.toLowerCase().includes(searchQuery.toLowerCase()))
      : allExercises.slice(0, 30),
    [allExercises, searchQuery]
  );

  // AI scan state
  const [scanning, setScanning] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(API_KEY_STORAGE).then((key) => {
      if (key) setApiKey(key);
    });
  }, []);

  const addExerciseToRoutine = (exercise: Exercise) => {
    setExercises((prev) => [
      ...prev,
      { exerciseId: exercise.id, name: exercise.name, sets: 3, reps: '8', weight: '' },
    ]);
    setShowSearch(false);
    setSearchQuery('');
  };

  const removeExercise = (index: number) => {
    setExercises((prev) => prev.filter((_, i) => i !== index));
  };

  const updateExercise = (index: number, field: Partial<RoutineExercise>) => {
    setExercises((prev) => prev.map((e, i) => i === index ? { ...e, ...field } : e));
  };

  const handleScan = async () => {
    const keyToUse = apiKey.trim();
    if (!keyToUse) {
      setShowApiKeyInput(true);
      return;
    }
    await runScan(keyToUse);
  };

  const handleSaveApiKey = async () => {
    const key = apiKey.trim();
    if (!key) return;
    await AsyncStorage.setItem(API_KEY_STORAGE, key);
    setShowApiKeyInput(false);
    await runScan(key);
  };

  const runScan = async (key: string) => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        base64: true,
        quality: 0.7,
      });

      if (result.canceled || !result.assets?.[0]?.base64) return;

      setScanning(true);
      const base64 = result.assets[0].base64;
      const mimeType = result.assets[0].mimeType ?? 'image/jpeg';

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 512,
          messages: [{
            role: 'user',
            content: [
              {
                type: 'image',
                source: { type: 'base64', media_type: mimeType, data: base64 },
              },
              {
                type: 'text',
                text: 'Extract all exercise names from this workout image. Return ONLY a valid JSON array of strings with no explanation. Example: ["Bench Press","Squat","Deadlift"]. If none found, return [].',
              },
            ],
          }],
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message ?? `API error ${response.status}`);
      }

      const data = await response.json();
      const rawText: string = data.content?.[0]?.text ?? '[]';

      // Extract JSON array from the response text
      const jsonMatch = rawText.match(/\[[\s\S]*\]/);
      const names: string[] = jsonMatch ? JSON.parse(jsonMatch[0]) : [];

      if (names.length === 0) {
        Alert.alert('No exercises found', 'Could not extract any exercise names from this image. Try a clearer photo of a workout plan.');
        return;
      }

      // Fuzzy-match to exercise database
      const matched: RoutineExercise[] = [];
      const unmatched: string[] = [];

      for (const name of names) {
        const lowerName = name.toLowerCase();
        const match = allExercises.find(
          (e) =>
            e.name.toLowerCase() === lowerName ||
            e.name.toLowerCase().includes(lowerName) ||
            lowerName.includes(e.name.toLowerCase())
        );
        if (match) {
          if (!matched.find((m) => m.exerciseId === match.id)) {
            matched.push({ exerciseId: match.id, name: match.name, sets: 3, reps: '8', weight: '' });
          }
        } else {
          unmatched.push(name);
        }
      }

      setExercises((prev) => [...prev, ...matched]);

      if (unmatched.length > 0) {
        Alert.alert(
          `${matched.length} exercises added`,
          `Could not match: ${unmatched.join(', ')}. You can add them manually.`
        );
      }
    } catch (e: any) {
      Alert.alert('Scan failed', e.message ?? 'Something went wrong. Check your API key.');
    } finally {
      setScanning(false);
    }
  };

  const handleSave = () => {
    if (!routineName.trim()) {
      Alert.alert('Name required', 'Please give your routine a name.');
      return;
    }
    if (exercises.length === 0) {
      Alert.alert('No exercises', 'Add at least one exercise to your routine.');
      return;
    }

    const now = Date.now();
    const template = templateRepo.create({
      name: routineName.trim(),
      useCount: 0,
      createdAt: now,
      updatedAt: now,
    });

    exercises.forEach((ex, position) => {
      templateRepo.addExercise({
        templateId: template.id,
        exerciseId: ex.exerciseId,
        position,
        defaultSets: ex.sets,
        defaultReps: parseInt(ex.reps) || undefined,
        defaultWeight: parseFloat(ex.weight) || undefined,
      });
    });

    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header */}
        <View style={{
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
          paddingHorizontal: spacing[5], paddingTop: spacing[4], paddingBottom: spacing[3],
          borderBottomWidth: 1, borderBottomColor: colors.border,
        }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={[typography.bodyMedium, { color: colors.textSecondary }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '700' }]}>
            New Routine
          </Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[typography.bodyMedium, { color: colors.primary, fontWeight: '700' }]}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing[5], gap: spacing[4] }}>
          {/* Name input */}
          <TextInput
            value={routineName}
            onChangeText={setRoutineName}
            placeholder="Routine name (e.g. Push Day)"
            placeholderTextColor={colors.textTertiary}
            style={[typography.headingSmall, {
              color: colors.textPrimary,
              backgroundColor: colors.surface,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: spacing[4],
              paddingVertical: spacing[3],
              minHeight: 52,
            }]}
          />

          {/* Scan photo button */}
          <TouchableOpacity
            onPress={handleScan}
            disabled={scanning}
            style={{
              flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
              gap: spacing[2], paddingVertical: spacing[3],
              borderRadius: 12, borderWidth: 1,
              borderColor: colors.primary,
              backgroundColor: colors.primary + '15',
            }}
          >
            {scanning ? (
              <ActivityIndicator color={colors.primary} size="small" />
            ) : (
              <Text style={{ fontSize: 18 }}>📷</Text>
            )}
            <Text style={[typography.labelMedium, { color: colors.primary, fontWeight: '600' }]}>
              {scanning ? 'Scanning…' : 'Scan Workout Photo'}
            </Text>
          </TouchableOpacity>

          {/* API key input (shown only when needed) */}
          {showApiKeyInput && (
            <View style={{
              backgroundColor: colors.surface, borderRadius: 12,
              borderWidth: 1, borderColor: colors.border, padding: spacing[4], gap: spacing[3],
            }}>
              <Text style={[typography.labelMedium, { color: colors.textPrimary, fontWeight: '600' }]}>
                Claude API Key
              </Text>
              <Text style={[typography.caption, { color: colors.textTertiary }]}>
                Enter your Anthropic API key to enable photo scanning. It's saved locally on your device.
              </Text>
              <TextInput
                value={apiKey}
                onChangeText={setApiKey}
                placeholder="sk-ant-..."
                placeholderTextColor={colors.textTertiary}
                secureTextEntry
                autoCapitalize="none"
                style={[typography.bodySmall, {
                  color: colors.textPrimary,
                  backgroundColor: colors.surfaceElevated,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: colors.border,
                  paddingHorizontal: spacing[3],
                  paddingVertical: spacing[3],
                  minHeight: 44,
                }]}
              />
              <View style={{ flexDirection: 'row', gap: spacing[3] }}>
                <TouchableOpacity
                  onPress={() => setShowApiKeyInput(false)}
                  style={{ flex: 1, paddingVertical: spacing[3], borderRadius: 8, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}
                >
                  <Text style={[typography.labelMedium, { color: colors.textSecondary }]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSaveApiKey}
                  style={{ flex: 1, paddingVertical: spacing[3], borderRadius: 8, backgroundColor: colors.primary, alignItems: 'center' }}
                >
                  <Text style={[typography.labelMedium, { color: colors.primaryForeground, fontWeight: '700' }]}>Save & Scan</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Exercise list */}
          {exercises.length > 0 && (
            <View style={{ gap: spacing[3] }}>
              <Text style={[typography.labelMedium, { color: colors.textTertiary }]}>
                Exercises ({exercises.length})
              </Text>
              {exercises.map((ex, idx) => (
                <View
                  key={`${ex.exerciseId}-${idx}`}
                  style={{
                    backgroundColor: colors.surface,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: colors.border,
                    padding: spacing[4],
                    gap: spacing[3],
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600', flex: 1 }]} numberOfLines={1}>
                      {ex.name}
                    </Text>
                    <TouchableOpacity onPress={() => removeExercise(idx)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                      <Text style={{ color: colors.error, fontSize: 18 }}>×</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Sets / Reps / Weight row */}
                  <View style={{ flexDirection: 'row', gap: spacing[3] }}>
                    {/* Sets stepper */}
                    <View style={{ alignItems: 'center', gap: 4 }}>
                      <Text style={[typography.caption, { color: colors.textTertiary }]}>Sets</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
                        <TouchableOpacity
                          onPress={() => updateExercise(idx, { sets: Math.max(1, ex.sets - 1) })}
                          style={{ width: 28, height: 28, borderRadius: 6, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}
                        >
                          <Text style={{ color: colors.textPrimary, fontSize: 16 }}>−</Text>
                        </TouchableOpacity>
                        <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '700', minWidth: 20, textAlign: 'center' }]}>
                          {ex.sets}
                        </Text>
                        <TouchableOpacity
                          onPress={() => updateExercise(idx, { sets: Math.min(20, ex.sets + 1) })}
                          style={{ width: 28, height: 28, borderRadius: 6, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}
                        >
                          <Text style={{ color: colors.textPrimary, fontSize: 16 }}>+</Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Reps */}
                    <View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                      <Text style={[typography.caption, { color: colors.textTertiary }]}>Reps</Text>
                      <TextInput
                        value={ex.reps}
                        onChangeText={(v) => updateExercise(idx, { reps: v })}
                        placeholder="8"
                        placeholderTextColor={colors.textTertiary}
                        keyboardType="number-pad"
                        style={[typography.bodyMedium, {
                          color: colors.textPrimary,
                          backgroundColor: colors.surfaceElevated,
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: colors.border,
                          paddingHorizontal: spacing[2],
                          paddingVertical: spacing[1],
                          minHeight: 36,
                          textAlign: 'center',
                          width: '100%',
                        }]}
                      />
                    </View>

                    {/* Weight */}
                    <View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                      <Text style={[typography.caption, { color: colors.textTertiary }]}>Weight</Text>
                      <TextInput
                        value={ex.weight}
                        onChangeText={(v) => updateExercise(idx, { weight: v })}
                        placeholder="—"
                        placeholderTextColor={colors.textTertiary}
                        keyboardType="decimal-pad"
                        style={[typography.bodyMedium, {
                          color: colors.textPrimary,
                          backgroundColor: colors.surfaceElevated,
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: colors.border,
                          paddingHorizontal: spacing[2],
                          paddingVertical: spacing[1],
                          minHeight: 36,
                          textAlign: 'center',
                          width: '100%',
                        }]}
                      />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Add exercise button */}
          <TouchableOpacity
            onPress={() => setShowSearch((s) => !s)}
            style={{
              paddingVertical: spacing[3],
              borderRadius: 12,
              borderWidth: 1.5,
              borderStyle: 'dashed',
              borderColor: colors.border,
              alignItems: 'center',
            }}
          >
            <Text style={[typography.labelMedium, { color: colors.textSecondary }]}>
              {showSearch ? '− Close Search' : '+ Add Exercise'}
            </Text>
          </TouchableOpacity>

          {/* Inline exercise search */}
          {showSearch && (
            <View style={{
              backgroundColor: colors.surface, borderRadius: 12,
              borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
            }}>
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search exercises…"
                placeholderTextColor={colors.textTertiary}
                autoFocus
                style={[typography.bodyMedium, {
                  color: colors.textPrimary,
                  paddingHorizontal: spacing[4],
                  paddingVertical: spacing[3],
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                  minHeight: 48,
                }]}
              />
              <FlatList
                data={filteredExercises}
                keyExtractor={(item) => String(item.id)}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => addExerciseToRoutine(item)}
                    style={{
                      paddingHorizontal: spacing[4],
                      paddingVertical: spacing[3],
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                      minHeight: 52,
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>{item.name}</Text>
                    <Text style={[typography.caption, { color: colors.textTertiary, textTransform: 'capitalize' }]}>
                      {item.muscleGroup.replace('_', ' ')} · {item.equipment}
                    </Text>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <View style={{ padding: spacing[5], alignItems: 'center' }}>
                    <Text style={[typography.bodySmall, { color: colors.textTertiary }]}>No exercises found</Text>
                  </View>
                }
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
