import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "../../../lib/mongodb";

export async function GET() {
  try {
    await connectToDatabase();
    const state = mongoose.connection.readyState;
    const names: Record<number, string> = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting",
    };
    return NextResponse.json({ ok: true, state, status: names[state] ?? "unknown" });
  } catch (err) {
    console.error("GET /api/db error:", err);
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}