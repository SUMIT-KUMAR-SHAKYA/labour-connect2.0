import { NextResponse } from "next/server";
export const dynamic = 'force-dynamic';

// NOTE: Previously used MongoDB/Mongoose for activity logs. Replaced by Supabase.
// Use the `notifications` table in Supabase for activity tracking.

export async function GET() {
  return NextResponse.json(
    { message: "Deprecated. Activity is tracked in the Supabase notifications table." },
    { status: 200 }
  );
}

export async function POST() {
  return NextResponse.json(
    { message: "Deprecated. Use the Supabase client directly." },
    { status: 200 }
  );
}
