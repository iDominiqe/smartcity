import type { AppEnv } from '../config/env.js';
import type { IDatabaseAdapter } from './interfaces.js';
import { MemoryDatabaseAdapter } from './adapters/memory.adapter.js';
import { MysqlDatabaseAdapter } from './adapters/mysql.adapter.js';
import { SqlDatabaseAdapterStub } from './adapters/sql-adapter.stub.js';

/**
 * Selects the concrete Repository Adapter based on `DB_DRIVER` in `.env`.
 */
export function createDatabaseAdapter(env: AppEnv): IDatabaseAdapter {
  switch (env.DB_DRIVER) {
    case 'memory':
      return new MemoryDatabaseAdapter();
    case 'mysql':
      return new MysqlDatabaseAdapter(env);
    case 'postgres':
    case 'sqlite':
    case 'supabase':
    case 'd1':
      return new SqlDatabaseAdapterStub(env);
    default:
      throw new Error(`Unsupported DB_DRIVER: ${String(env.DB_DRIVER)}`);
  }
}
