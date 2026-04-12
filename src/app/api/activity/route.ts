import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Activity from "@/models/Activity";

export async function GET() {
    try {
        await dbConnect();
        const activities = await Activity.find().sort({ createdAt: -1 }).limit(50);
        return NextResponse.json({ success: true, data: activities }, { status: 200 });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        await dbConnect();
        const body = await req.json();
        const newAct = await Activity.create(body);
        return NextResponse.json({ success: true, data: newAct }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
