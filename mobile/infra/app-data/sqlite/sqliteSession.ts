import type { SQLiteDatabase } from 'expo-sqlite';

import { SerialTaskQueue } from '@/shared/utils/serialTaskQueue';

import { openAndMigrateDatabase } from './migrations';

/** Owns the lazy connection and serializes complete reads and transactions on that connection. */
export class SqliteSession {
  private database: Promise<SQLiteDatabase> | null = null;
  private readonly queue = new SerialTaskQueue();

  private getDatabase(): Promise<SQLiteDatabase> {
    if (!this.database) {
      this.database = openAndMigrateDatabase().catch((error: unknown) => {
        this.database = null;
        throw error;
      });
    }
    return this.database;
  }

  run<Result>(operation: (database: SQLiteDatabase) => Promise<Result>): Promise<Result> {
    return this.queue.run(async () => operation(await this.getDatabase()));
  }
}
