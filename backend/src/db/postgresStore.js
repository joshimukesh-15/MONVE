/**
 * PostgreSQL adapter scaffold matching memoryStore.js repository interface.
 *
 * Production integration steps:
 *   1. Install `pg`: `npm --prefix backend install pg`
 *   2. Run `docker compose -f backend/docker-compose.yml up -d`
 *   3. Set `STORE_MODE=postgres` and `DATABASE_URL=...` in `backend/.env`
 *   4. Implement transactional row locking (`SELECT quantity_available FROM inventory
 *      WHERE variant_id = $1 FOR UPDATE`) inside `withTransaction()`.
 */
export function createPostgresStore({ databaseUrl }) {
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required when STORE_MODE=postgres');
  }

  return {
    mode: 'postgres',
    async withTransaction() {
      throw new Error(
        'PostgreSQL runtime adapter requires installing `pg` and connecting DATABASE_URL. Use STORE_MODE=memory for zero-setup runs.'
      );
    },
  };
}
