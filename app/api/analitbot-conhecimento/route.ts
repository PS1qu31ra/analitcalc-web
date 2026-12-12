import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE, REFRESH_COOKIE, validateSession } from "../../../lib/sso";
import { responderAnalito } from "../../../lib/analito/motorAnalito";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(request: Request) {
  const jar = cookies();
  const session = await validateSession(jar.get(COOKIE)?.value, jar.get(REFRESH_COOKIE)?.value);
  if (!session.ok) return NextResponse.json({ error: "Acesso não autorizado" }, { status: 401 });

  try {
    const body = await request.json();
    const pergunta = String(body.pergunta ?? "").trim();
    const contexto = String(body.contexto ?? "").trim();
    if (!pergunta) {
      return NextResponse.json({ encontrou: false, resposta: "Digite uma pergunta para o Analito." }, { status: 400 });
    }
    const response = NextResponse.json(responderAnalito(pergunta, contexto));
    if (session.refreshed) {
      response.cookies.set(COOKIE, session.idToken, {
        httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 3600,
      });
      if (session.refreshToken) {
        response.cookies.set(REFRESH_COOKIE, session.refreshToken, {
          httpOnly: true, secure: true, sameSite: "lax", path: "/",
        });
      }
    }
    return response;
  } catch (erro) {
    return NextResponse.json({
      encontrou: false,
      resposta: erro instanceof Error ? `Erro ao consultar o Analito: ${erro.message}` : "Erro inesperado ao consultar o Analito.",
    }, { status: 500 });
  }
}
