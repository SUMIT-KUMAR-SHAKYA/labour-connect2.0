import mongoose, { Schema, model, models } from 'mongoose';

export interface IWorker {
    _id?: string;
    name: string;
    role: string;
    price: number;
    isAvailable: boolean;
    phone: string;
    image: string;
    rating: number;
    reviews: number;
    tag: string;
    location: string;
    state: string;
    city: string;
    registeredBy: 'self' | 'agent';
    isVerified: boolean;
    bio?: string;
    skills?: string[];
}

const WorkerSchema = new Schema<IWorker>({
    name: { type: String, required: true },
    role: { type: String, required: true },
    price: { type: Number, required: true, default: 450 },
    isAvailable: { type: Boolean, default: true },
    phone: { type: String, required: true },
    image: { type: String, default: "" },
    rating: { type: Number, default: 4.5 },
    reviews: { type: Number, default: 10 },
    tag: { type: String, default: "Verified" },
    location: { type: String, default: "India" },
    state: { type: String, required: true },
    city: { type: String, required: true },
    registeredBy: { type: String, enum: ['self', 'agent'], default: 'self' },
    isVerified: { type: Boolean, default: false },
    bio: { type: String, default: "" },
    skills: [{ type: String }],
}, { timestamps: true });

// Production Optimization: Adding Indexes for faster queries
WorkerSchema.index({ role: 1, city: 1 });
WorkerSchema.index({ isAvailable: 1 });
WorkerSchema.index({ phone: 1 });

const Worker = models.Worker || model<IWorker>('Worker', WorkerSchema);

export default Worker;
