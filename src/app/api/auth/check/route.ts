import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");
  const cookieToken =
    request.headers
      .get("cookie")
      ?.split("; ")
      .find((c) => c.startsWith("artist_token="))
      ?.split("=")[1] ?? "";

  const valid = (token || cookieToken) === process.env.ARTIST_PASSWORD;
  return NextResponse.json({ authenticated: valid });
}
