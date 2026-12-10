import { Client } from "pg";
import { afterAll, beforeAll, expect, inject, test } from "vitest";

const url = `${inject("baseUrl")}/api/v1/status`;

// Conexão própria do teste, para comparar a resposta com o banco de verdade.
const database = new Client({
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT),
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
});

beforeAll(() => database.connect());
afterAll(() => database.end());

test("GET /api/v1/status retorna 200 com a data e a hora atuais", async () => {
  const before = Date.now();
  const response = await fetch(url);
  const after = Date.now();

  expect(response.status).toBe(200);

  const { updated_at } = await response.json();
  expect(new Date(updated_at).toISOString()).toBe(updated_at);
  expect(Date.parse(updated_at)).toBeGreaterThanOrEqual(before);
  expect(Date.parse(updated_at)).toBeLessThanOrEqual(after);
});

test("GET /api/v1/status retorna os dados do banco", async () => {
  const { rows } = await database.query("SHOW max_connections");
  const response = await fetch(url);
  const { dependencies } = await response.json();

  expect(dependencies.database.version).toBe("19.0");
  expect(dependencies.database.max_connections).toBe(
    Number(rows[0].max_connections),
  );
  // No mínimo a conexão deste teste e a do servidor.
  expect(dependencies.database.opened_connections).toBeGreaterThanOrEqual(2);
  expect(dependencies.database.opened_connections).toBeLessThanOrEqual(
    dependencies.database.max_connections,
  );
});

test("GET /api/v1/status responde", async () => {
  await fetch(url);
});
