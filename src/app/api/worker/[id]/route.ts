import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Worker from '@/models/Worker';

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        await dbConnect();
        const deletedWorker = await Worker.findByIdAndDelete(params.id);
        
        if (!deletedWorker) {
            return NextResponse.json({ success: false, error: 'Worker not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: 'Worker deleted' });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Delete failed' }, { status: 400 });
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        await dbConnect();
        const body = await request.json();
        const updatedWorker = await Worker.findByIdAndUpdate(params.id, body, { new: true });
        return NextResponse.json({ success: true, data: updatedWorker });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Update failed' }, { status: 400 });
    }
}
