import { NextResponse } from "next/server";
import { COOKIE, REFRESH_COOKIE } from "../../../../../lib/sso";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(COOKIE);
  response.cookies.delete(REFRESH_COOKIE);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function GET() {
  const response = NextResponse.redirect("https://analitcalcportal.vercel.app/");
  response.cookies.delete(COOKIE);
  response.cookies.delete(REFRESH_COOKIE);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
