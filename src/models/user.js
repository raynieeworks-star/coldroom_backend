import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },

        phone: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            maxlength: 72,
            select: false,
        },

        role: {
            type: String,
            required: true,
            enum: ['farmer', 'trader', 'operator', 'attendant'],
        },

        region: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },

        isVerified: {
            type: Boolean,
            default: false,
        },

        verificationCodeHash: {
            type: String,
            select: false,
        },

        verificationCodeExpiresAt: Date,
    },
    { timestamps: true }
);

userSchema.pre('save', async function hashPassword() {
    if (!this.isModified('password')) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
    return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);