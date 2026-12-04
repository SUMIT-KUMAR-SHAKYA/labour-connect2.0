import { NextResponse } from "next/server";

// NOTE: Previously used MongoDB/Mongoose. Replaced by Supabase.
// Worker signup is now done via Supabase Phone OTP + workers table insert.

export async function POST() {
  return NextResponse.json(
    { message: "Deprecated. Worker signup now uses Supabase Auth." },
    { status: 200 }
  );
}
