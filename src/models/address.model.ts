import mongoose, { Document, Schema, Model } from 'mongoose';
import { versioningPlugin } from '../utils';

export interface IAddress extends Document {
    readonly _id: Schema.Types.ObjectId;
    userId: Schema.Types.ObjectId;
    label?: string;
    isPrimary?: boolean;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
    createdAt: Date;
    updatedAt: Date;
    __v: number;
}

const AddressSchema: Schema<IAddress> = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        label: { type: String },
        isPrimary: { type: Boolean },
        line1: { type: String, required: true },
        line2: { type: String },
        city: { type: String, required: true },
        state: { type: String, required: true },
        country: { type: String, required: true },
        zipCode: { type: String, required: true },
    },
    {
        timestamps: true
    }
);

versioningPlugin(AddressSchema);

export const AddressModel: Model<IAddress> = mongoose.model<IAddress>('Address', AddressSchema);