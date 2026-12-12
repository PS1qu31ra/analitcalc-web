export const COOKIE = "__Host-analit_session";
export const REFRESH_COOKIE = "__Host-analit_refresh";
export const PORTAL = "https://analitcalcportal.vercel.app";
export const TOOL = "https://analitcalc-web.vercel.app";

export function safeNext(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/";
  try {
    const url = new URL(value, TOOL);
    return url.origin === TOOL && !url.pathname.startsWith("/api/") ? url.pathname + url.search : "/";
  } catch { return "/"; }
}

export function loginUrl(next: string) {
  return PORTAL + "/sso?next=" + encodeURIComponent(safeNext(next));
}

export async function authorized(token?: string): Promise<boolean> {
  const key = process.env.FIREBASE_API_KEY;
  if (!key || !token || token.length > 8192) return false;
  try {
    const lookup = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + encodeURIComponent(key), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!lookup.ok) return false;
    const user = (await lookup.json()).users?.[0];
    if (!user?.emailVerified || user.disabled || typeof user.localId !== "string") return false;

    const base = "https://firestore.googleapis.com/v1/projects/analit-ecosystem/databases/(default)/documents/";
    const read = (path: string) => fetch(base + path, {
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const app = await read("apps/titulometria-classica");
    if (!app.ok) return false;
    const fields = (await app.json()).fields;
    if (fields?.status?.stringValue !== "active") return false;
    if (fields?.accessMode?.stringValue === "public") return true;
    const permission = await read("userPermissions/" + encodeURIComponent(user.localId) + "/apps/titulometria-classica");
    return permission.ok && (await permission.json()).fields?.status?.stringValue === "active";
  } catch { return false; }
}

type RefreshedCredentials = { idToken: string; refreshToken: string };

export async function refreshFirebaseToken(refreshToken?: string): Promise<RefreshedCredentials | null> {
  const key = process.env.FIREBASE_API_KEY;
  if (!key || !refreshToken || refreshToken.length > 4096) return null;
  try {
    const response = await fetch("https://securetoken.googleapis.com/v1/token?key=" + encodeURIComponent(key), {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (typeof data.id_token !== "string" || typeof data.refresh_token !== "string") return null;
    return { idToken: data.id_token, refreshToken: data.refresh_token };
  } catch { return null; }
}

export async function validateSession(idToken?: string, refreshToken?: string) {
  if (await authorized(idToken)) {
    return { ok: true as const, idToken: idToken!, refreshToken, refreshed: false };
  }
  const fresh = await refreshFirebaseToken(refreshToken);
  if (!fresh || !(await authorized(fresh.idToken))) return { ok: false as const };
  return { ok: true as const, ...fresh, refreshed: true };
}
