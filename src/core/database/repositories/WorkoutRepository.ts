import { getDatabase } from '../db';
import { WorkoutSessionRow } from '../../types/database.types';
import { WorkoutMapper } from '../mappers/WorkoutMapper';
import { WorkoutSession } from '../../../features/workout/types/workout.types';

export class WorkoutRepository {
  private get db() {
    return getDatabase();
  }

  create(data: Omit<WorkoutSession, 'id' | 'exercises'>): WorkoutSession {
    const row = WorkoutMapper.toPersistence(data);
    const result = this.db.runSync(
      `INSERT INTO workout_sessions
        (name, type, started_at, finished_at, notes, duration_seconds, template_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        row.name,
        row.type,
        row.started_at,
        row.finished_at,
        row.notes,
        row.duration_seconds,
        row.template_id,
        row.created_at,
        row.updated_at,
      ]
    );
    return { ...data, id: result.lastInsertRowId, exercises: [] };
  }

  findById(id: number): WorkoutSession | null {
    const row = this.db.getFirstSync<WorkoutSessionRow>(
      'SELECT * FROM workout_sessions WHERE id = ?',
      [id]
    );
    return row ? WorkoutMapper.toDomain(row) : null;
  }

  findAll(limit = 50, offset = 0): WorkoutSession[] {
    const rows = this.db.getAllSync<WorkoutSessionRow>(
      'SELECT * FROM workout_sessions ORDER BY started_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    return rows.map(WorkoutMapper.toDomain);
  }

  findCompleted(limit = 50, offset = 0): WorkoutSession[] {
    const rows = this.db.getAllSync<WorkoutSessionRow>(
      'SELECT * FROM workout_sessions WHERE finished_at IS NOT NULL ORDER BY started_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    return rows.map(WorkoutMapper.toDomain);
  }

  findActive(): WorkoutSession | null {
    const row = this.db.getFirstSync<WorkoutSessionRow>(
      'SELECT * FROM workout_sessions WHERE finished_at IS NULL ORDER BY started_at DESC LIMIT 1'
    );
    return row ? WorkoutMapper.toDomain(row) : null;
  }

  update(id: number, updates: Partial<Omit<WorkoutSession, 'id' | 'exercises'>>): void {
    const now = Date.now();
    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (updates.name !== undefined) { fields.push('name = ?'); values.push(updates.name); }
    if (updates.type !== undefined) { fields.push('type = ?'); values.push(updates.type); }
    if (updates.startedAt !== undefined) { fields.push('started_at = ?'); values.push(updates.startedAt); }
    if (updates.finishedAt !== undefined) { fields.push('finished_at = ?'); values.push(updates.finishedAt ?? null); }
    if (updates.notes !== undefined) { fields.push('notes = ?'); values.push(updates.notes ?? null); }
    if (updates.durationSeconds !== undefined) { fields.push('duration_seconds = ?'); values.push(updates.durationSeconds ?? null); }
    if (updates.templateId !== undefined) { fields.push('template_id = ?'); values.push(updates.templateId ?? null); }

    fields.push('updated_at = ?');
    values.push(now);
    values.push(id);

    if (fields.length === 0) return;

    this.db.runSync(
      `UPDATE workout_sessions SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  delete(id: number): void {
    this.db.runSync('DELETE FROM workout_sessions WHERE id = ?', [id]);
  }

  findByDateRange(startMs: number, endMs: number): WorkoutSession[] {
    const rows = this.db.getAllSync<WorkoutSessionRow>(
      'SELECT * FROM workout_sessions WHERE started_at >= ? AND started_at <= ? ORDER BY started_at DESC',
      [startMs, endMs]
    );
    return rows.map(WorkoutMapper.toDomain);
  }

  countAll(): number {
    const result = this.db.getFirstSync<{ count: number }>(
      'SELECT COUNT(*) as count FROM workout_sessions WHERE finished_at IS NOT NULL'
    );
    return result?.count ?? 0;
  }
}
