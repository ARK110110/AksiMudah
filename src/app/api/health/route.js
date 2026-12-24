import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    success: true,
    service: "aksimudah-web",
    status: "ok",
    timestamp: new Date().toISOString(),
  });
}
