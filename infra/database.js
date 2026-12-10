import { Pool } from "pg";

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT),
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  // Sem isso, uma requisição espera para sempre se o banco não responder.
  connectionTimeoutMillis: 3000,
});

// Sem este listener, a queda de uma conexão ociosa derruba o processo.
pool.on("error", (error) => {
  console.error("Conexão ociosa com o banco caiu:", error.message);
});

export function query(text, values) {
  return pool.query(text, values);
}
