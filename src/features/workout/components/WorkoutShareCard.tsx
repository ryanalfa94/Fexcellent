import React from 'react';
import { View, Text, Dimensions } from 'react-native';
import { format } from 'date-fns';
import Svg, { Circle } from 'react-native-svg';
import BodyHighlighter from 'react-native-body-highlighter';
import { formatWorkoutDuration } from '../../../core/utils/formatters';

const W = Dimensions.get('window').width;

const TYPE_COLORS: Record<string, string> = {
  push: '#F97316', pull: '#4ECDC4', legs: '#A78BFA',
  upper: '#FFD60A', lower: '#FF6B35', full_body: '#FF4757',
  cardio: '#4ECDC4', custom: '#9CA3AF',
};

// Mapping from app muscle groups → body-highlighter slug names
type Slug =
  | 'abs' | 'adductors' | 'biceps' | 'calves' | 'chest'
  | 'deltoids' | 'forearm' | 'gluteal' | 'hamstring'
  | 'lower-back' | 'neck' | 'obliques' | 'quadriceps'
  | 'trapezius' | 'triceps' | 'upper-back';

const MUSCLE_TO_SLUG: Partial<Record<string, Slug[]>> = {
  chest: ['chest'],
  back: ['upper-back', 'trapezius'],
  shoulders: ['deltoids'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  forearms: ['forearm'],
  core: ['abs'],
  quadriceps: ['quadriceps'],
  hamstrings: ['hamstring'],
  glutes: ['gluteal'],
  legs: ['quadriceps', 'hamstring'],
  calves: ['calves'],
  neck: ['neck'],
  other: [],
};

function getMuscleData(muscleGroups: string[]) {
  const seen = new Set<Slug>();
  for (const mg of muscleGroups) {
    const mapped = MUSCLE_TO_SLUG[mg];
    if (mapped) mapped.forEach((s) => seen.add(s));
  }
  return Array.from(seen).map((slug) => ({ slug, intensity: 1 }));
}

function fmtVol(v: number): string {
  return Math.round(v).toLocaleString();
}

// Ring (donut) chart — react-native-svg
function RingChart({
  volume, weightUnit, goal,
}: {
  volume: number; weightUnit: string; goal: number;
}) {
  const size = 124;
  const sw = 13;
  const r = (size - sw) / 2;
  const circ = 2 * Math.PI * r;
  const pct = goal > 0 ? Math.min(volume / goal, 1) : 0;
  const pctInt = Math.round(pct * 100);
  const offset = circ * (1 - pct);

  // Arc color: blue < 50%, purple 50–99%, gold at 100%
  const arcColor = pct >= 1 ? '#F59E0B' : pct >= 0.5 ? '#A78BFA' : '#3B82F6';

  // Bottom label always uses full comma-formatted number
  const fullNum = Math.round(volume).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const bottomLabel = `${fullNum} ${weightUnit} · ${pctInt}%`;

  return (
    <View style={{ alignItems: 'center' }}>
      {/* Section label above ring */}
      <Text style={{
        color: '#4B5563', fontSize: 8, fontWeight: '700',
        letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 5,
      }}>
        Workout Vol
      </Text>

      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={{ position: 'absolute' }}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke="#1E1E1E" strokeWidth={sw} fill="none" />
          <Circle
            cx={size / 2} cy={size / 2} r={r}
            stroke={arcColor} strokeWidth={sw} fill="none"
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round"
            rotation={-90} origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>
        {/* Three-layer center text */}
        <View style={{ alignItems: 'center', paddingHorizontal: 10 }}>
          <Text style={{ color: '#6B7280', fontSize: 9, fontWeight: '700', letterSpacing: 0.8 }}>
            VOLUME
          </Text>
          <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800', letterSpacing: -0.3, marginVertical: 1 }}>
            {fmtVol(volume)}
          </Text>
          <Text style={{ color: '#60A5FA', fontSize: 8, fontWeight: '600', textAlign: 'center' }}>
            {bottomLabel}
          </Text>
        </View>
      </View>
    </View>
  );
}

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
  muscleGroups: string[];
  gender: 'male' | 'female';
  weeklyVolume: number;
  weeklyVolumeGoal: number;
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
  muscleGroups,
  gender,
  weeklyVolume,
  weeklyVolumeGoal,
}: WorkoutShareCardProps) {
  const typeColor = TYPE_COLORS[workoutType] ?? '#F97316';
  const typeLabel = workoutType.charAt(0).toUpperCase() + workoutType.slice(1).replace('_', ' ');
  const totalSets = exercises.reduce((s, ex) => s + ex.totalSets, 0);
  const muscleData = getMuscleData(muscleGroups);

  const visibleExercises = exercises.slice(0, 5);
  const hiddenCount = exercises.length - visibleExercises.length;

  // Body scale: width = 200*scale, height = 400*scale
  const bodyScale = 0.42;

  return (
    <View style={{ width: W, backgroundColor: '#0A0A0A', paddingHorizontal: 24, paddingTop: 32, paddingBottom: 24 }}>

      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <Text style={{ color: '#F97316', fontSize: 13, fontWeight: '800', letterSpacing: 3 }}>
          FLEXCELLENT
        </Text>
        <View style={{
          paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
          backgroundColor: typeColor + '20', borderWidth: 1, borderColor: typeColor + '60',
        }}>
          <Text style={{ color: typeColor, fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>
            {typeLabel.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Green divider */}
      <View style={{ height: 1, backgroundColor: '#F97316', marginBottom: 20, opacity: 0.25 }} />

      {/* Workout name + date */}
      <Text style={{ color: '#FFFFFF', fontSize: 30, fontWeight: '800', letterSpacing: -0.5, lineHeight: 36, marginBottom: 6 }}>
        {workoutName}
      </Text>
      <Text style={{ color: '#6B7280', fontSize: 13, fontWeight: '500', marginBottom: 22, letterSpacing: 0.3 }}>
        {format(new Date(startedAt), 'EEEE, MMM d · yyyy')}
      </Text>

      {/* Stats panel: ring (left) + 3 stats (right) */}
      <View style={{
        flexDirection: 'row',
        backgroundColor: '#111111',
        borderRadius: 18,
        borderWidth: 1,
        borderColor: '#1F1F1F',
        marginBottom: 22,
        padding: 18,
        alignItems: 'center',
        gap: 18,
      }}>
        {/* Ring chart — weekly volume vs goal */}
        <RingChart
          volume={weeklyVolume}
          weightUnit={weightUnit}
          goal={weeklyVolumeGoal}
        />

        {/* 3 stats */}
        <View style={{ flex: 1, gap: 14 }}>
          {[
            { label: 'TIME', value: durationSeconds ? formatWorkoutDuration(durationSeconds) : '—', color: '#F97316' },
            { label: 'EXERCISES', value: String(exercises.length), color: '#4ECDC4' },
            { label: 'SETS', value: String(completedSets), color: '#A78BFA' },
          ].map((s) => (
            <View key={s.label} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ color: '#4B5563', fontSize: 10, fontWeight: '700', letterSpacing: 0.8 }}>{s.label}</Text>
              <Text style={{ color: s.color, fontSize: 16, fontWeight: '800', letterSpacing: -0.3 }}>{s.value}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Body section + exercise list */}
      <View style={{ flexDirection: 'row', gap: 16, marginBottom: 20, alignItems: 'flex-start' }}>

        {/* Exercise list */}
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#4B5563', fontSize: 10, fontWeight: '700', letterSpacing: 1, marginBottom: 10 }}>
            EXERCISES
          </Text>
          {visibleExercises.map((ex, i) => (
            <View
              key={i}
              style={{
                flexDirection: 'row', alignItems: 'center',
                paddingVertical: 8,
                borderBottomWidth: i < visibleExercises.length - 1 ? 1 : 0,
                borderBottomColor: '#161616',
              }}
            >
              <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: '#F97316', marginRight: 10, opacity: 0.8 }} />
              <Text style={{ color: '#D1D5DB', fontSize: 13, fontWeight: '600', flex: 1 }} numberOfLines={1}>
                {ex.name}
              </Text>
              <Text style={{ color: '#4B5563', fontSize: 11, fontWeight: '500' }}>
                {ex.completedSets}s
              </Text>
            </View>
          ))}
          {hiddenCount > 0 && (
            <Text style={{ color: '#374151', fontSize: 11, marginTop: 6, fontStyle: 'italic' }}>
              +{hiddenCount} more
            </Text>
          )}
        </View>

        {/* Body silhouettes — front & back */}
        <View style={{ gap: 4 }}>
          <Text style={{ color: '#4B5563', fontSize: 10, fontWeight: '700', letterSpacing: 1, marginBottom: 6, textAlign: 'center' }}>
            MUSCLES
          </Text>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            <BodyHighlighter
              data={muscleData}
              gender={gender}
              side="front"
              scale={bodyScale}
              colors={['#F97316']}
              defaultFill="#1A1A1A"
              border="#2A2A2A"
            />
            <BodyHighlighter
              data={muscleData}
              gender={gender}
              side="back"
              scale={bodyScale}
              colors={['#F97316']}
              defaultFill="#1A1A1A"
              border="#2A2A2A"
            />
          </View>
        </View>
      </View>

      {/* PRs */}
      {prs.length > 0 && (
        <View style={{
          backgroundColor: '#0D0B00', borderRadius: 12,
          borderWidth: 1, borderColor: '#F59E0B40',
          padding: 14, marginBottom: 20, gap: 6,
        }}>
          <Text style={{ color: '#F59E0B', fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 2 }}>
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

      {/* Footer */}
      <View style={{ height: 1, backgroundColor: '#1A1A1A', marginBottom: 14 }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: '#374151', fontSize: 11, fontWeight: '700', letterSpacing: 2 }}>FLEXCELLENT</Text>
        <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
          <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: '#F97316' }} />
          <Text style={{ color: '#374151', fontSize: 11, fontWeight: '500', letterSpacing: 0.5 }}>
            Track. Improve. Dominate.
          </Text>
        </View>
      </View>
    </View>
  );
}
