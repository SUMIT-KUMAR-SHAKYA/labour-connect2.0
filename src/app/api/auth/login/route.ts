import { NextResponse } from "next/server";

// NOTE: Previously used MongoDB/Mongoose. Replaced by Supabase.
// Auth is now handled by Supabase Phone OTP (supabase.auth.signInWithOtp).

export async function POST() {
  return NextResponse.json(
    { message: "Deprecated. Auth is now handled by Supabase OTP. Use /auth/login." },
    { status: 200 }
  );
}
