import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { password } = await request.json();

  if (password !== process.env.ARTIST_PASSWORD) {
    return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set("artist_token", password, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
    // no maxAge = session cookie, deleted when browser closes
  });
  return response;
}
