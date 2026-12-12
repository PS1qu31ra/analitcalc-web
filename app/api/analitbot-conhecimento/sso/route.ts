import { createDecipheriv, createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { COOKIE, REFRESH_COOKIE, TOOL, validateSession } from "../../../../lib/sso";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Ticket = { token?: string; refreshToken?: string; next?: string; exp?: number };

function decryptTicket(ticket: string, secret: string): Ticket | null {
  try {
    if (ticket.length > 16000) return null;
    const raw = Buffer.from(ticket, "base64url");
    if (raw.length < 29) return null;
    const iv = raw.subarray(0, 12);
    const tag = raw.subarray(12, 28);
    const encrypted = raw.subarray(28);
    const key = createHash("sha256").update(secret, "utf8").digest();
    const decipher = createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    const clear = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
    return JSON.parse(clear) as Ticket;
  } catch { return null; }
}

function safeNext(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\\\")) return "/";
  try {
    const url = new URL(value, TOOL);
    return url.origin === TOOL && !url.pathname.startsWith("/api/") ? url.pathname + url.search : "/";
  } catch { return "/"; }
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== "https://analitcalcportal.vercel.app") {
    return NextResponse.json({ error: "Origem não autorizada" }, { status: 403 });
  }
  const secret = process.env.ANALITCALC_SSO_SECRET;
  if (!secret || secret.length < 32) {
    return NextResponse.json({ error: "SSO não configurado no servidor" }, { status: 503 });
  }
  try {
    const form = await request.formData();
    const ticketValue = form.get("ticket");
    if (typeof ticketValue !== "string") return NextResponse.json({ error: "Autorização ausente" }, { status: 400 });
    const ticket = decryptTicket(ticketValue, secret);
    if (!ticket || typeof ticket.exp !== "number" || ticket.exp < Date.now() ||
        typeof ticket.token !== "string" || typeof ticket.refreshToken !== "string") {
      return NextResponse.json({ error: "Autorização inválida ou expirada" }, { status: 401 });
    }

    const session = await validateSession(ticket.token, ticket.refreshToken);
    if (!session.ok || !session.refreshToken) {
      return NextResponse.json({ error: "Acesso não autorizado ou permissão ausente" }, { status: 401 });
    }

    const response = NextResponse.redirect(new URL(safeNext(ticket.next), TOOL), 303);
    response.cookies.set(COOKIE, session.idToken, {
      httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 3600,
    });
    response.cookies.set(REFRESH_COOKIE, session.refreshToken, {
      httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 400,
    });
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch {
    return NextResponse.json({ error: "Falha ao processar autorização SSO" }, { status: 500 });
  }
}
