import mongoose, { Document, Schema, Model } from 'mongoose';
import { versioningPlugin } from '../utils';

enum UserRole {
    USER = 'user',
    ADMIN = 'admin',
}

enum UserActiveStatus {
    ACTIVE = 'active',
    DEACTIVE = 'deactive'
}

enum Gender {
    MALE = 'male',
    FEMALE = 'female',
    OTHER = 'other',
}

export interface IUser extends Document {
    readonly _id: Schema.Types.ObjectId;
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    password: string;
    role: UserRole;
    status: UserActiveStatus;
    gender: Gender;
    addresses: Schema.Types.ObjectId[]; 
    addressCount: number;
    createdAt: Date;
    updatedAt: Date;
    __v: number;
}

const UserSchema: Schema<IUser> = new Schema(
    {
        firstName: {
            type: String,
            required: [true, 'firstname is required'],
            trim: true,
        },
        middleName: {
            type: String,
            trim: true,
        },
        lastName: {
            type: String,
            required: [true, 'Lastname is required'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: 8
        },
        role: {
            type: String,
            enum: [UserRole.USER, UserRole.ADMIN],
            default: UserRole.USER,
        },
        status: {
            type: String,
            enum: [UserActiveStatus.ACTIVE, UserActiveStatus.DEACTIVE], 
            required: true,
            default: UserActiveStatus.ACTIVE,
        },
        gender: { 
            type: String,
            enum: [Gender.MALE, Gender.FEMALE, Gender.OTHER],
            required: true
        },
        addresses: [{ 
            type: Schema.Types.ObjectId,
            ref: 'Address'
        }]
    },
    {
        timestamps: true
    }
);


UserSchema.virtual('addressCount', {
    ref: 'Address',
    localField: '_id',
    foreignField: 'userId',
    count: true
});

UserSchema.set('toJSON', { virtuals: true });
UserSchema.set('toObject', { virtuals: true });


versioningPlugin(UserSchema);

// Indexes for performance
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ status: 1 });

export const UserModel: Model<IUser> = mongoose.model<IUser>('User', UserSchema);