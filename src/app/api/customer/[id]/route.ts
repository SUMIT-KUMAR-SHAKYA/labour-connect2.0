import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Customer from '@/models/Customer';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
    try {
        await dbConnect();
        const body = await request.json();
        const customer = await Customer.findByIdAndUpdate(params.id, body, { new: true });
        return NextResponse.json({ success: true, data: customer });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Update failed' }, { status: 400 });
    }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
    try {
        await dbConnect();
        await Customer.findByIdAndDelete(params.id);
        return NextResponse.json({ success: true, message: 'Customer deleted' });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Delete failed' }, { status: 400 });
    }
}
