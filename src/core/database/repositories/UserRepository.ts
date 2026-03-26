import { getDatabase } from '../db';
import { UserRow } from '../../types/database.types';
import { UserProfile, FirstDayOfWeek } from '../../../features/workout/types/workout.types';

export class UserRepository {
  private get db() {
    return getDatabase();
  }

  getOrCreate(): UserProfile {
    const existing = this.db.getFirstSync<UserRow>('SELECT * FROM users LIMIT 1');
    if (existing) return this.rowToDomain(existing);

    const now = Date.now();
    this.db.runSync(
      `INSERT INTO users
        (display_name, bodyweight, height, date_of_birth, avatar_uri,
         weight_unit, distance_unit, weekly_goal, default_rest_duration,
         auto_start_timer, haptics_enabled, dark_mode, first_day_of_week,
         onboarding_complete, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [null, null, null, null, null, 'kg', 'km', 3, 90, 1, 1, 'auto', '1', 0, now, now]
    );
    const created = this.db.getFirstSync<UserRow>('SELECT * FROM users LIMIT 1');
    return this.rowToDomain(created!);
  }

  update(updates: Partial<Omit<UserProfile, 'id'>>): void {
    const now = Date.now();
    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (updates.displayName !== undefined) { fields.push('display_name = ?'); values.push(updates.displayName ?? null); }
    if (updates.bodyweight !== undefined) { fields.push('bodyweight = ?'); values.push(updates.bodyweight ?? null); }
    if (updates.height !== undefined) { fields.push('height = ?'); values.push(updates.height ?? null); }
    if (updates.dateOfBirth !== undefined) { fields.push('date_of_birth = ?'); values.push(updates.dateOfBirth ?? null); }
    if (updates.avatarUri !== undefined) { fields.push('avatar_uri = ?'); values.push(updates.avatarUri ?? null); }
    if (updates.weightUnit !== undefined) { fields.push('weight_unit = ?'); values.push(updates.weightUnit); }
    if (updates.distanceUnit !== undefined) { fields.push('distance_unit = ?'); values.push(updates.distanceUnit); }
    if (updates.weeklyGoal !== undefined) { fields.push('weekly_goal = ?'); values.push(updates.weeklyGoal); }
    if (updates.defaultRestDuration !== undefined) { fields.push('default_rest_duration = ?'); values.push(updates.defaultRestDuration); }
    if (updates.autoStartTimer !== undefined) { fields.push('auto_start_timer = ?'); values.push(updates.autoStartTimer ? 1 : 0); }
    if (updates.hapticsEnabled !== undefined) { fields.push('haptics_enabled = ?'); values.push(updates.hapticsEnabled ? 1 : 0); }
    if (updates.darkMode !== undefined) { fields.push('dark_mode = ?'); values.push(updates.darkMode); }
    if (updates.firstDayOfWeek !== undefined) { fields.push('first_day_of_week = ?'); values.push(String(updates.firstDayOfWeek)); }
    if (updates.onboardingComplete !== undefined) { fields.push('onboarding_complete = ?'); values.push(updates.onboardingComplete ? 1 : 0); }
    if (updates.fitnessLevel !== undefined) { fields.push('fitness_level = ?'); values.push(updates.fitnessLevel ?? null); }
    if (updates.fitnessGoal !== undefined) { fields.push('fitness_goal = ?'); values.push(updates.fitnessGoal ?? null); }
    if (updates.sessionLength !== undefined) { fields.push('session_length = ?'); values.push(updates.sessionLength ?? null); }
    if (updates.weeklyVolumeGoal !== undefined) { fields.push('weekly_volume_goal = ?'); values.push(updates.weeklyVolumeGoal ?? null); }

    if (fields.length === 0) return;

    fields.push('updated_at = ?');
    values.push(now);

    this.db.runSync(`UPDATE users SET ${fields.join(', ')}`, values);
  }

  private rowToDomain(row: UserRow): UserProfile {
    return {
      id: row.id,
      displayName: row.display_name ?? undefined,
      bodyweight: row.bodyweight ?? undefined,
      height: row.height ?? undefined,
      dateOfBirth: row.date_of_birth ?? undefined,
      avatarUri: row.avatar_uri ?? undefined,
      weightUnit: row.weight_unit,
      distanceUnit: row.distance_unit,
      weeklyGoal: row.weekly_goal,
      defaultRestDuration: row.default_rest_duration,
      autoStartTimer: row.auto_start_timer === 1,
      hapticsEnabled: row.haptics_enabled === 1,
      darkMode: row.dark_mode,
      firstDayOfWeek: (() => {
        const n = parseInt(row.first_day_of_week, 10);
        if (!isNaN(n) && n >= 0 && n <= 6) return n as FirstDayOfWeek;
        // Legacy string values: 'monday' → 1, anything else → 0 (Sunday)
        return (row.first_day_of_week === 'monday' ? 1 : 0) as FirstDayOfWeek;
      })(),
      onboardingComplete: row.onboarding_complete === 1,
      fitnessLevel: (row.fitness_level as any) ?? undefined,
      fitnessGoal: (row.fitness_goal as any) ?? undefined,
      sessionLength: (row.session_length as any) ?? undefined,
      weeklyVolumeGoal: row.weekly_volume_goal ?? undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
