import Confetti from "./confetti";

export const revalidate = 60;

const TABNEWS_URL = "https://www.tabnews.com.br";

async function getTotalContents() {
  try {
    const response = await fetch(
      `${TABNEWS_URL}/api/v1/contents?strategy=new&per_page=1`,
      { next: { revalidate: 60 }, signal: AbortSignal.timeout(3000) },
    );
    const total = Number(response.headers.get("x-pagination-total-rows"));
    return response.ok && Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

export default async function Page() {
  const total = await getTotalContents();

  return (
    <main>
      <Confetti />
      <h1>Home quebrada de propósito</h1>
      <p className="message">
        Estamos neste exato momento reconstruindo o TabNews, um lugar na
        internet para quem trabalha com tecnologia e precisa consumir conteúdos
        com valor concreto
      </p>
      <p className="total">
        {total === null ? (
          "Não foi possível carregar o total de conteúdos publicados."
        ) : (
          <>
            <strong>{total.toLocaleString("pt-BR")}</strong> conteúdos
            publicados no TabNews
          </>
        )}
      </p>
      <a href={TABNEWS_URL} target="_blank" rel="noopener noreferrer">
        Visitar o TabNews oficial
      </a>
    </main>
  );
}
