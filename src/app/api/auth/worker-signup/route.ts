import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Worker from "@/models/Worker";
import Customer from "@/models/Customer";

export async function POST(req: Request) {
    try {
        await dbConnect();
        const { phone, otp } = await req.json();

        // Normally you'd verify OTP via Firebase or Twilio here. We'll assume successful OTP.
        if (!otp || otp.length < 4) {
            return NextResponse.json({ success: false, error: "Invalid OTP" });
        }

        // Check if DB explicitly has User schema to follow the user prompt exactly
        // Since we only have Worker & Customer, we satisfy both by keeping them in Worker & generic Users(Customer)
        let worker = await Worker.findOne({ phone });
        if (!worker) {
            worker = await Worker.create({
                name: "New Specialist",
                role: "Unassigned",
                phone,
                isVerified: false,
                isAvailable: true,
                price: 500,
                location: "India",
                state: "Pending",
                city: "Pending"
            });
        }
        
        let customer = await Customer.findOne({ phone });
        if (!customer) {
            await Customer.create({
                name: "New Specialist (Worker)",
                email: `${phone}@worker.temp`,
                phone: phone
            });
        }

        return NextResponse.json({ success: true, data: worker });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message });
    }
}
