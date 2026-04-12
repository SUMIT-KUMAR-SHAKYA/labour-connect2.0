import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Worker from '@/models/Worker';

const FAKE_WORKERS = [
    { name: "Rahul Sharma", role: "Electrician", price: 550, isAvailable: true, phone: "+91 98765 43210", tag: "Expert", location: "Delhi, DL", rating: 4.9, reviews: 124 },
    { name: "Suresh Kumar", role: "Plumber", price: 450, isAvailable: true, phone: "+91 96543 21098", tag: "Verified", location: "Mumbai, MH", rating: 4.7, reviews: 89 },
    { name: "Anita Devi", role: "Painter", price: 800, isAvailable: true, phone: "+91 91234 56789", tag: "Premium", location: "Nagpur, MH", rating: 4.8, reviews: 56 },
    { name: "Mohan Lal", role: "Carpenter", price: 600, isAvailable: true, phone: "+91 99887 76655", tag: "Verified", location: "Pune, MH", rating: 4.6, reviews: 110 },
    { name: "Arjun Singh", role: "Mason", price: 700, isAvailable: true, phone: "+91 66554 43322", tag: "Top Rated", location: "Bangalore, KA", rating: 4.9, reviews: 230 },
    { name: "Priya Patel", role: "Electrician", price: 500, isAvailable: true, phone: "+91 77889 90011", tag: "Verified", location: "Ahmedabad, GJ", rating: 4.5, reviews: 45 },
    { name: "Deepak Yadav", role: "Plumber", price: 400, isAvailable: true, phone: "+91 88776 65544", tag: "Star", location: "Lucknow, UP", rating: 4.7, reviews: 78 },
    { name: "Sunita Reddy", role: "Painter", price: 900, isAvailable: true, phone: "+91 99001 12233", tag: "Expert", location: "Hyderabad, TS", rating: 4.8, reviews: 67 },
    { name: "Vijay Kumar", role: "Carpenter", price: 550, isAvailable: true, phone: "+91 11223 34455", tag: "Verified", location: "Chennai, TN", rating: 4.6, reviews: 92 },
    { name: "Karan Johar", role: "Mason", price: 650, isAvailable: true, phone: "+91 55667 78899", tag: "Verified", location: "Jaipur, RJ", rating: 4.9, reviews: 145 },
];

export async function GET() {
    try {
        await dbConnect();
        
        // Clear existing workers for a fresh seed
        await Worker.deleteMany({});
        
        // Insert fake workers
        const workers = await Worker.insertMany(FAKE_WORKERS);
        
        return NextResponse.json({ 
            success: true, 
            message: "Database seeded successfully!", 
            count: workers.length 
        });
    } catch (error) {
        return NextResponse.json({ 
            success: false, 
            error: "Seeding failed", 
            details: error instanceof Error ? error.message : "Internal Server Error" 
        }, { status: 500 });
    }
}
