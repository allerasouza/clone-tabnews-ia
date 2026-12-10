import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";

const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");

// Pede uma porta livre ao sistema, para não conflitar com um `npm run dev`.
async function getFreePort() {
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const { port } = probe.address();
  probe.close();
  await once(probe, "close");
  return port;
}

async function stop(server) {
  if (server.exitCode !== null || server.signalCode !== null) return;
  const exited = once(server, "exit");
  server.kill();
  await exited;
}

async function waitUntilReady(server, url) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error("O servidor encerrou antes de ficar pronto.");
    }
    try {
      await fetch(url, { signal: AbortSignal.timeout(5000) });
      return;
    } catch {
      await sleep(200);
    }
  }
  throw new Error("O servidor não respondeu em 30 segundos.");
}

export default async function setup(project) {
  // O `next start` roda em modo de produção e não lê o .env.development.
  // Carregado aqui, vale para o servidor e para os testes.
  process.loadEnvFile(".env.development");

  const port = await getFreePort();
  const url = `http://127.0.0.1:${port}`;
  // Chama o Next direto pelo Node (sem npm no meio) para que o kill
  // atinja o próprio processo do servidor.
  const server = spawn(
    process.execPath,
    [nextBin, "start", "-H", "127.0.0.1", "-p", String(port)],
    { stdio: ["ignore", "ignore", "inherit"] },
  );

  try {
    await waitUntilReady(server, url);
  } catch (error) {
    await stop(server);
    throw error;
  }

  project.provide("baseUrl", url);

  return () => stop(server);
}
