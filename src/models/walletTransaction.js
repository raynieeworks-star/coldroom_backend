import mongoose from 'mongoose';

const koboField = (extra = {}) => ({
    type: Number,
    validate: {
        validator: Number.isInteger,
        message: '{PATH} must be a whole number (in kobo)',
    },
    ...extra,
});

const walletTransactionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Booking',
        },

        type: {
            type: String,
            enum: ['refund', 'credit', 'debit'],
            required: true,
        },

        amount: koboField({ required: true, min: 1 }),

        balanceAfter: koboField({ required: true, min: 0 }),

        isWithdrawable: {
            type: Boolean,
            default: true,
        },

        note: {
            type: String,
            trim: true,
            maxlength: 300,
        },

        reference: {
            type: String,
            trim: true,
            unique: true,
            sparse: true,
        },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

walletTransactionSchema.index({ user: 1, createdAt: -1 });
walletTransactionSchema.index({ booking: 1 });

export default mongoose.model('WalletTransaction', walletTransactionSchema);