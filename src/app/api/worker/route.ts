import { NextResponse } from "next/server";

// NOTE: This route previously used MongoDB/Mongoose.
// It has been replaced by Supabase. Data is now served from
// the `workers` table in Supabase — use the supabase client directly
// in your components or server actions.

export async function GET() {
  return NextResponse.json(
    { message: "This endpoint is deprecated. Please use the Supabase client directly." },
    { status: 200 }
  );
}

export async function POST() {
  return NextResponse.json(
    { message: "This endpoint is deprecated. Please use the Supabase client directly." },
    { status: 200 }
  );
}
