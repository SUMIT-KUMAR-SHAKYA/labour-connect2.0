import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Worker from "@/models/Worker";
import Customer from "@/models/Customer";

export async function POST(req: Request) {
    try {
        await dbConnect();
        const { phone } = await req.json();

        if (!phone) {
            return NextResponse.json({ success: false, error: "Phone number is required" });
        }

        // Check if Worker
        const worker = await Worker.findOne({ phone });
        if (worker) {
            return NextResponse.json({ success: true, role: "worker", data: worker });
        }

        // Check if Customer
        const customer = await Customer.findOne({ phone });
        if (customer) {
            return NextResponse.json({ success: true, role: "customer", data: customer });
        }

        return NextResponse.json({ success: false, error: "User not found. Please sign up." });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message });
    }
}
