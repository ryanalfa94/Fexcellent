import { WorkoutSessionRow } from '../../types/database.types';
import { WorkoutSession } from '../../../features/workout/types/workout.types';

export class WorkoutMapper {
  static toDomain(row: WorkoutSessionRow): WorkoutSession {
    return {
      id: row.id,
      name: row.name,
      type: row.type as WorkoutSession['type'],
      startedAt: row.started_at,
      finishedAt: row.finished_at ?? undefined,
      notes: row.notes ?? undefined,
      durationSeconds: row.duration_seconds ?? undefined,
      templateId: row.template_id ?? undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      exercises: [],
    };
  }

  static toPersistence(
    session: Omit<WorkoutSession, 'id' | 'exercises'>
  ): Omit<WorkoutSessionRow, 'id'> {
    return {
      name: session.name,
      type: session.type,
      started_at: session.startedAt,
      finished_at: session.finishedAt ?? null,
      notes: session.notes ?? null,
      duration_seconds: session.durationSeconds ?? null,
      template_id: session.templateId ?? null,
      created_at: session.createdAt,
      updated_at: session.updatedAt,
    };
  }
}
