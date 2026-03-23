import { getDatabase } from '../db';
import { TemplateRow, TemplateExerciseRow } from '../../types/database.types';
import { Template, TemplateExercise } from '../../../features/workout/types/workout.types';

export class TemplateRepository {
  private get db() {
    return getDatabase();
  }

  create(data: Omit<Template, 'id'>): Template {
    const result = this.db.runSync(
      `INSERT INTO templates (name, description, last_used_at, use_count, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.description ?? null,
        data.lastUsedAt ?? null,
        data.useCount,
        data.createdAt,
        data.updatedAt,
      ]
    );
    return { ...data, id: result.lastInsertRowId };
  }

  findById(id: number): Template | null {
    const row = this.db.getFirstSync<TemplateRow>(
      'SELECT * FROM templates WHERE id = ?',
      [id]
    );
    return row ? this.rowToDomain(row) : null;
  }

  findAll(): Template[] {
    const rows = this.db.getAllSync<TemplateRow>(
      'SELECT * FROM templates ORDER BY updated_at DESC'
    );
    return rows.map((r) => this.rowToDomain(r));
  }

  update(id: number, updates: Partial<Omit<Template, 'id'>>): void {
    const now = Date.now();
    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (updates.name !== undefined) { fields.push('name = ?'); values.push(updates.name); }
    if (updates.description !== undefined) { fields.push('description = ?'); values.push(updates.description ?? null); }
    if (updates.lastUsedAt !== undefined) { fields.push('last_used_at = ?'); values.push(updates.lastUsedAt ?? null); }
    if (updates.useCount !== undefined) { fields.push('use_count = ?'); values.push(updates.useCount); }

    fields.push('updated_at = ?');
    values.push(now);
    values.push(id);

    this.db.runSync(
      `UPDATE templates SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  delete(id: number): void {
    this.db.runSync('DELETE FROM templates WHERE id = ?', [id]);
  }

  // Template exercises
  addExercise(data: Omit<TemplateExercise, 'id'>): TemplateExercise {
    const result = this.db.runSync(
      `INSERT INTO template_exercises
        (template_id, exercise_id, position, default_sets, default_reps, default_weight, default_rest)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.templateId,
        data.exerciseId,
        data.position,
        data.defaultSets,
        data.defaultReps ?? null,
        data.defaultWeight ?? null,
        data.defaultRest ?? null,
      ]
    );
    return { ...data, id: result.lastInsertRowId };
  }

  findExercisesByTemplate(templateId: number): TemplateExercise[] {
    const rows = this.db.getAllSync<TemplateExerciseRow>(
      'SELECT * FROM template_exercises WHERE template_id = ? ORDER BY position ASC',
      [templateId]
    );
    return rows.map(this.exerciseRowToDomain);
  }

  removeExercise(templateExerciseId: number): void {
    this.db.runSync('DELETE FROM template_exercises WHERE id = ?', [templateExerciseId]);
  }

  private rowToDomain(row: TemplateRow): Template {
    return {
      id: row.id,
      name: row.name,
      description: row.description ?? undefined,
      lastUsedAt: row.last_used_at ?? undefined,
      useCount: row.use_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private exerciseRowToDomain(row: TemplateExerciseRow): TemplateExercise {
    return {
      id: row.id,
      templateId: row.template_id,
      exerciseId: row.exercise_id,
      position: row.position,
      defaultSets: row.default_sets,
      defaultReps: row.default_reps ?? undefined,
      defaultWeight: row.default_weight ?? undefined,
      defaultRest: row.default_rest ?? undefined,
    };
  }
}
