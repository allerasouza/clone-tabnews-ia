import { Pool } from "pg";

// Com DATABASE_URL (Neon, no Preview da Vercel), o SSL é obrigatório e o
// certificado é verificado. Um `sslmode` na própria URL prevalece sobre o `ssl`.
// Sem ela, vale o banco local do Docker, que não usa SSL.
const connection = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL, ssl: true }
  : {
      host: process.env.POSTGRES_HOST,
      port: Number(process.env.POSTGRES_PORT),
      user: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,
    };

const pool = new Pool({
  ...connection,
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
