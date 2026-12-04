import { NextResponse } from "next/server";

// NOTE: Previously used to seed MongoDB. Replaced by Supabase.
// Use the Supabase SQL Editor to seed initial data directly.

export async function GET() {
  return NextResponse.json(
    { message: "Deprecated. Seed data directly via the Supabase SQL Editor." },
    { status: 200 }
  );
}
