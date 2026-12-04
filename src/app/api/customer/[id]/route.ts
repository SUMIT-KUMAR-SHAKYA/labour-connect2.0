import { NextResponse } from "next/server";

// NOTE: Previously used MongoDB/Mongoose. Replaced by Supabase.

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
