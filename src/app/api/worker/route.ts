import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Worker from '@/models/Worker';

export async function GET() {
    try {
        await dbConnect();
        const workers = await Worker.find({}).sort({ createdAt: -1 });
        return NextResponse.json({ success: true, data: workers });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Database connection failed' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        await dbConnect();
        const body = await request.json();
        
        // If updating an existing worker via id
        if (body.id) {
            const updatedWorker = await Worker.findByIdAndUpdate(
                body.id, 
                { price: body.price, isAvailable: body.isAvailable },
                { new: true }
            );
            return NextResponse.json({ success: true, data: updatedWorker });
        }

        const worker = await Worker.create(body);
        return NextResponse.json({ success: true, data: worker }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to process request' }, { status: 400 });
    }
}

export async function PATCH(request: Request) {
    try {
        await dbConnect();
        const { id, price, isAvailable } = await request.json();
        const updatedWorker = await Worker.findByIdAndUpdate(id, { price, isAvailable }, { new: true });
        return NextResponse.json({ success: true, data: updatedWorker });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Update failed' }, { status: 400 });
    }
}
