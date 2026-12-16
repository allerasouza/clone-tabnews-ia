# clone-tabnews-ia

Clone do [TabNews](https://tabnews.com.br) feito como exercício do curso [curso.dev](https://curso.dev), construído com a ajuda de agentes de IA.

## Stack

- Next.js (App Router, pasta `app/`)
- React
- PostgreSQL 19.0 no Docker (`infra/compose.yaml`), com as credenciais em `.env.development`
- Se `DATABASE_URL` existir, ela tem prioridade sobre essas credenciais e a conexão usa SSL (no Preview da Vercel, um banco do Neon)

## Scripts

- `npm run dev`: servidor de desenvolvimento
- `npm run build`: build de produção
- `npm run start`: servidor de produção
- `npm run services:up`: sobe o banco local
- `npm run services:down`: para o banco local
- `npm test`: sobe o banco, faz o build e roda os testes

## Testes

- Toda rota precisa de um teste E2E em `tests/`, que acessa o servidor e o banco de verdade, sem mocks.
