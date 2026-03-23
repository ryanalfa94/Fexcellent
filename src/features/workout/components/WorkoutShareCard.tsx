import React from 'react';
import { View, Text, Dimensions } from 'react-native';
import { format } from 'date-fns';
import { formatWorkoutDuration } from '../../../core/utils/formatters';

const W = Dimensions.get('window').width;
const CARD_W = W;

const TYPE_COLORS: Record<string, string> = {
  push: '#39E87A', pull: '#4ECDC4', legs: '#A78BFA',
  upper: '#FFD60A', lower: '#FF6B35', full_body: '#FF4757',
  cardio: '#4ECDC4', custom: '#9CA3AF',
};

const STAT_COLORS = ['#39E87A', '#4ECDC4', '#A78BFA', '#FF6B35'];

export interface ShareExercise {
  name: string;
  completedSets: number;
  totalSets: number;
  topWeight: number | null;
  topReps: number | null;
}

export interface SharePR {
  exerciseName: string;
  weight: number;
  reps: number;
}

export interface WorkoutShareCardProps {
  workoutName: string;
  workoutType: string;
  startedAt: number;
  durationSeconds: number | null;
  exercises: ShareExercise[];
  prs: SharePR[];
  weightUnit: string;
  totalVolume: number;
  completedSets: number;
}

export function WorkoutShareCard({
  workoutName,
  workoutType,
  startedAt,
  durationSeconds,
  exercises,
  prs,
  weightUnit,
  totalVolume,
  completedSets,
}: WorkoutShareCardProps) {
  const typeColor = TYPE_COLORS[workoutType] ?? '#39E87A';
  const typeLabel = workoutType.charAt(0).toUpperCase() + workoutType.slice(1).replace('_', ' ');

  const fmtVol = (v: number) =>
    v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(Math.round(v));

  const stats = [
    { value: durationSeconds ? formatWorkoutDuration(durationSeconds) : '—', label: 'Time', color: STAT_COLORS[0] },
    { value: String(exercises.length), label: 'Exercises', color: STAT_COLORS[1] },
    { value: String(completedSets), label: 'Sets', color: STAT_COLORS[2] },
    { value: totalVolume > 0 ? `${fmtVol(totalVolume)}` : '—', label: weightUnit.toUpperCase(), color: STAT_COLORS[3] },
  ];

  const visibleExercises = exercises.slice(0, 5);
  const hiddenCount = exercises.length - visibleExercises.length;

  return (
    <View style={{
      width: CARD_W,
      backgroundColor: '#0A0A0A',
      paddingHorizontal: 28,
      paddingTop: 36,
      paddingBottom: 28,
    }}>

      {/* Header row */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <Text style={{
          color: '#39E87A',
          fontSize: 13,
          fontWeight: '800',
          letterSpacing: 3,
        }}>
          FLEXCELLENT
        </Text>
        <View style={{
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: 20,
          backgroundColor: typeColor + '20',
          borderWidth: 1,
          borderColor: typeColor + '60',
        }}>
          <Text style={{ color: typeColor, fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>
            {typeLabel.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Green divider */}
      <View style={{ height: 1, backgroundColor: '#39E87A', marginBottom: 24, opacity: 0.3 }} />

      {/* Workout name */}
      <Text style={{
        color: '#FFFFFF',
        fontSize: 34,
        fontWeight: '800',
        letterSpacing: -0.5,
        lineHeight: 40,
        marginBottom: 8,
      }}>
        {workoutName}
      </Text>

      {/* Date */}
      <Text style={{
        color: '#6B7280',
        fontSize: 13,
        fontWeight: '500',
        marginBottom: 28,
        letterSpacing: 0.3,
      }}>
        {format(new Date(startedAt), 'EEEE, MMM d · yyyy')}
      </Text>

      {/* Stats grid */}
      <View style={{
        flexDirection: 'row',
        backgroundColor: '#141414',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#1F1F1F',
        marginBottom: 28,
        overflow: 'hidden',
      }}>
        {stats.map((s, i) => (
          <View
            key={s.label}
            style={{
              flex: 1,
              alignItems: 'center',
              paddingVertical: 16,
              borderRightWidth: i < 3 ? 1 : 0,
              borderRightColor: '#1F1F1F',
            }}
          >
            <Text style={{ color: s.color, fontSize: 20, fontWeight: '800', letterSpacing: -0.5 }}>
              {s.value}
            </Text>
            <Text style={{ color: '#4B5563', fontSize: 10, fontWeight: '600', marginTop: 3, letterSpacing: 0.5 }}>
              {s.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Exercise list */}
      <View style={{ marginBottom: prs.length > 0 ? 20 : 28 }}>
        {visibleExercises.map((ex, i) => (
          <View
            key={i}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 9,
              borderBottomWidth: i < visibleExercises.length - 1 ? 1 : 0,
              borderBottomColor: '#1A1A1A',
            }}
          >
            {/* Dot */}
            <View style={{
              width: 6, height: 6, borderRadius: 3,
              backgroundColor: '#39E87A',
              marginRight: 12,
              opacity: 0.8,
            }} />
            <Text style={{
              color: '#E5E7EB',
              fontSize: 14,
              fontWeight: '600',
              flex: 1,
            }} numberOfLines={1}>
              {ex.name}
            </Text>
            <Text style={{ color: '#6B7280', fontSize: 12, fontWeight: '500' }}>
              {ex.completedSets} sets
              {ex.topWeight != null ? `  ·  ${ex.topWeight} ${weightUnit}` : ''}
            </Text>
          </View>
        ))}
        {hiddenCount > 0 && (
          <Text style={{ color: '#4B5563', fontSize: 12, marginTop: 8, fontStyle: 'italic' }}>
            + {hiddenCount} more exercise{hiddenCount !== 1 ? 's' : ''}
          </Text>
        )}
      </View>

      {/* PRs */}
      {prs.length > 0 && (
        <View style={{
          backgroundColor: '#0D0B00',
          borderRadius: 12,
          borderWidth: 1,
          borderColor: '#F59E0B40',
          padding: 14,
          marginBottom: 24,
          gap: 6,
        }}>
          <Text style={{
            color: '#F59E0B',
            fontSize: 11,
            fontWeight: '800',
            letterSpacing: 1.5,
            marginBottom: 2,
          }}>
            🏆  NEW RECORDS
          </Text>
          {prs.map((pr, i) => (
            <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: '#D1D5DB', fontSize: 13, fontWeight: '500', flex: 1 }} numberOfLines={1}>
                {pr.exerciseName}
              </Text>
              <Text style={{ color: '#F59E0B', fontSize: 13, fontWeight: '700' }}>
                {pr.weight} {weightUnit} × {pr.reps}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Bottom divider + branding */}
      <View style={{ height: 1, backgroundColor: '#1F1F1F', marginBottom: 16 }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{
          color: '#374151',
          fontSize: 11,
          fontWeight: '700',
          letterSpacing: 2,
        }}>
          FLEXCELLENT
        </Text>
        <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#39E87A' }} />
          <Text style={{ color: '#374151', fontSize: 11, fontWeight: '500', letterSpacing: 0.5 }}>
            Track. Improve. Dominate.
          </Text>
        </View>
      </View>
    </View>
  );
}
