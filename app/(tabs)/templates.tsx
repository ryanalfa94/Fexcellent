import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Template } from '../../src/features/workout/types/workout.types';
import { TemplateRepository } from '../../src/core/database/repositories/TemplateRepository';
import { useActiveWorkout } from '../../src/features/workout/hooks/useActiveWorkout';
import { getDatabase } from '../../src/core/database/db';
import { format } from 'date-fns';
import { ms } from '../../src/core/utils/responsive';

const templateRepo = new TemplateRepository();

function getExerciseNames(templateId: number): string[] {
  try {
    const db = getDatabase();
    const rows = db.getAllSync<{ name: string }>(
      `SELECT e.name FROM template_exercises te
       JOIN exercises e ON e.id = te.exercise_id
       WHERE te.template_id = ?
       ORDER BY te.position ASC`,
      [templateId]
    );
    return rows.map((r) => r.name);
  } catch {
    return [];
  }
}

function timeAgo(ts: number) {
  const d = Math.floor((Date.now() - ts) / 86400000);
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  if (d < 7) return `${d}d ago`;
  return format(new Date(ts), 'MMM d');
}

export default function RoutinesScreen() {
  const { colors, typography, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { startWorkout } = useActiveWorkout();
  const [templates, setTemplates] = useState<Template[]>([]);

  const load = useCallback(() => {
    setTemplates(templateRepo.findAll());
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleStart = (template: Template) => {
    startWorkout({ templateId: template.id });
    router.push('/workout/active');
  };

  const handleDelete = (template: Template) => {
    Alert.alert(
      'Delete Routine',
      `Delete "${template.name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: () => {
            templateRepo.delete(template.id);
            load();
          },
        },
      ]
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View style={{
          paddingHorizontal: spacing[5], paddingTop: insets.top + spacing[4], paddingBottom: spacing[3],
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <Text style={[typography.displaySmall, { color: colors.textPrimary, fontWeight: '700' }]}>
            Routines
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/modals/create-routine')}
            style={{
              width: ms(44), height: ms(44), borderRadius: ms(22),
              backgroundColor: colors.primary,
              alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Text style={{ color: colors.primaryForeground, fontSize: 22, lineHeight: 26, fontWeight: '300' }}>+</Text>
          </TouchableOpacity>
        </View>

        {templates.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: spacing[16], paddingHorizontal: spacing[8] }}>
            <Text style={{ fontSize: 48, marginBottom: spacing[4] }}>📋</Text>
            <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600', textAlign: 'center', marginBottom: spacing[2] }]}>
              No routines yet
            </Text>
            <Text style={[typography.bodySmall, { color: colors.textTertiary, textAlign: 'center', marginBottom: spacing[6] }]}>
              Tap + to build a routine, or finish a workout and save it as one.
            </Text>
          </View>
        ) : (
          <View style={{ paddingHorizontal: spacing[5], gap: spacing[3] }}>
            {templates.map((t) => (
              <View
                key={t.id}
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: colors.border,
                  overflow: 'hidden',
                }}
              >
                {/* Main tap area */}
                <TouchableOpacity
                  onPress={() => handleStart(t)}
                  activeOpacity={0.8}
                  style={{ padding: spacing[4] }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <View style={{ flex: 1, marginRight: spacing[3] }}>
                      <Text style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '600', marginBottom: 4 }]}>
                        {t.name}
                      </Text>
                      {(() => {
                        const names = getExerciseNames(t.id);
                        if (names.length === 0) return null;
                        return (
                          <Text style={[typography.caption, { color: colors.textTertiary, marginBottom: 4 }]} numberOfLines={2}>
                            {names.join(' · ')}
                          </Text>
                        );
                      })()}
                      <View style={{ flexDirection: 'row', gap: spacing[3] }}>
                        {t.useCount > 0 && (
                          <Text style={[typography.caption, { color: colors.textTertiary }]}>
                            {t.useCount} use{t.useCount !== 1 ? 's' : ''}
                          </Text>
                        )}
                        {t.lastUsedAt ? (
                          <Text style={[typography.caption, { color: colors.textTertiary }]}>
                            Last: {timeAgo(t.lastUsedAt)}
                          </Text>
                        ) : (
                          <Text style={[typography.caption, { color: colors.textTertiary }]}>Never used</Text>
                        )}
                      </View>
                    </View>

                    {/* Start button */}
                    <View style={{
                      paddingHorizontal: spacing[4],
                      paddingVertical: spacing[2],
                      borderRadius: 8,
                      backgroundColor: colors.primary + '20',
                      borderWidth: 1,
                      borderColor: colors.primary,
                    }}>
                      <Text style={[typography.labelMedium, { color: colors.primary }]}>Start</Text>
                    </View>
                  </View>
                </TouchableOpacity>

                {/* Action strip */}
                <View style={{
                  flexDirection: 'row',
                  borderTopWidth: 1,
                  borderTopColor: colors.border,
                }}>
                  <TouchableOpacity
                    onPress={() => router.push(`/modals/edit-routine?id=${t.id}`)}
                    style={{
                      flex: 1, paddingVertical: spacing[2],
                      alignItems: 'center',
                      borderRightWidth: 1,
                      borderRightColor: colors.border,
                    }}
                  >
                    <Text style={[typography.caption, { color: colors.textSecondary }]}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDelete(t)}
                    style={{ flex: 1, paddingVertical: spacing[2], alignItems: 'center' }}
                  >
                    <Text style={[typography.caption, { color: colors.error }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
