import { getDatabase } from '../db';

export interface BodyweightEntry {
  id: number;
  weight: number;
  loggedAt: number;
}

export class BodyweightRepository {
  private get db() {
    return getDatabase();
  }

  log(weight: number): BodyweightEntry {
    const now = Date.now();
    const result = this.db.runSync(
      'INSERT INTO bodyweight_log (weight, logged_at) VALUES (?, ?)',
      [weight, now]
    );
    return { id: result.lastInsertRowId, weight, loggedAt: now };
  }

  findRecent(limit = 10): BodyweightEntry[] {
    const rows = this.db.getAllSync<{ id: number; weight: number; logged_at: number }>(
      'SELECT * FROM bodyweight_log ORDER BY logged_at DESC LIMIT ?',
      [limit]
    );
    return rows.map((r) => ({ id: r.id, weight: r.weight, loggedAt: r.logged_at }));
  }

  getLatest(): BodyweightEntry | null {
    const row = this.db.getFirstSync<{ id: number; weight: number; logged_at: number }>(
      'SELECT * FROM bodyweight_log ORDER BY logged_at DESC LIMIT 1'
    );
    return row ? { id: row.id, weight: row.weight, loggedAt: row.logged_at } : null;
  }
}
