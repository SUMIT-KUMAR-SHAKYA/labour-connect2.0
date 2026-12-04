import { NextResponse } from "next/server";

// NOTE: Previously used MongoDB/Mongoose. Replaced by Supabase.
// Query the `profiles` table with the supabase client instead.

export async function GET() {
  return NextResponse.json(
    { message: "Deprecated. Use the Supabase client directly." },
    { status: 200 }
  );
}

export async function POST() {
  return NextResponse.json(
    { message: "Deprecated. Use the Supabase client directly." },
    { status: 200 }
  );
}
