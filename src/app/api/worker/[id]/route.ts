import { NextResponse } from "next/server";

// NOTE: This route previously used MongoDB/Mongoose.
// Replaced by Supabase — query the `workers` table directly.

export async function GET() {
  return NextResponse.json(
    { message: "Deprecated. Use the Supabase client directly." },
    { status: 200 }
  );
}

export async function PUT() {
  return NextResponse.json(
    { message: "Deprecated. Use the Supabase client directly." },
    { status: 200 }
  );
}
