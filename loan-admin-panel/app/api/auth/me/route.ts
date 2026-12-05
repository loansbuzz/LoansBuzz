import { NextResponse } from "next/server";
import { verifyToken } from "../../../lib/auth";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization",
  "Cache-Control": "no-store",
};

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers });
}

export function GET(request: Request) {
  const token = request.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  const user = token && verifyToken(token);
  if (!user) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401, headers });
  }
  return NextResponse.json({ user }, { headers });
}
