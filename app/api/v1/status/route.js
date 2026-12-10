import { query } from "../../../../infra/database";

export const dynamic = "force-dynamic";

export async function GET() {
  // Uma consulta só, para a própria rota não ocupar várias conexões.
  const { rows } = await query(`
    SELECT
      current_setting('server_version') AS version,
      current_setting('max_connections')::int AS max_connections,
      (
        SELECT count(*)::int
        FROM pg_stat_activity
        WHERE datname = current_database()
      ) AS opened_connections
  `);

  return Response.json({
    updated_at: new Date().toISOString(),
    dependencies: { database: rows[0] },
  });
}
