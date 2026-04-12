import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Customer from '@/models/Customer';

export async function GET() {
    try {
        await dbConnect();
        const customers = await Customer.find({}).sort({ createdAt: -1 });
        return NextResponse.json({ success: true, data: customers });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to fetch customers' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        await dbConnect();
        const body = await request.json();
        
        // Find existing customer by email
        let customer = await Customer.findOne({ email: body.email });
        if (customer) {
            // Update phone if they provided a new one
            if (body.phone && customer.phone !== body.phone) {
                customer.phone = body.phone;
                await customer.save();
            }
            return NextResponse.json({ success: true, data: customer }, { status: 200 });
        }
        
        customer = await Customer.create(body);
        return NextResponse.json({ success: true, data: customer }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message || 'Registration failed' }, { status: 400 });
    }
}
