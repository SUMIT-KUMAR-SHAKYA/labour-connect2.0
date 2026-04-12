import mongoose, { Schema, Document } from "mongoose";

export interface IActivity extends Document {
    message: string;
    workerId?: string;
    workerName?: string;
    customerId?: string;
    createdAt: Date;
}

const ActivitySchema = new Schema({
    message: { type: String, required: true },
    workerId: { type: String },
    workerName: { type: String },
    customerId: { type: String },
    // TTL index auto-deletes log after 30 days (2592000 seconds)
    createdAt: { type: Date, default: Date.now, expires: 2592000 }
});

export default mongoose.models.Activity || mongoose.model<IActivity>("Activity", ActivitySchema);
