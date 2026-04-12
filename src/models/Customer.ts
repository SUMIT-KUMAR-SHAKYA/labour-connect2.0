import mongoose, { Schema, model, models } from 'mongoose';

export interface ICustomer {
    _id?: string;
    name: string;
    email: string;
    phone?: string;
    isBlocked: boolean;
    createdAt?: Date;
}

const CustomerSchema = new Schema<ICustomer>({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String },
    isBlocked: { type: Boolean, default: false },
}, { timestamps: true });

// Production Optimization: Adding Indexes
CustomerSchema.index({ phone: 1 });
CustomerSchema.index({ isBlocked: 1 });

const Customer = models.Customer || model<ICustomer>('Customer', CustomerSchema);

export default Customer;
