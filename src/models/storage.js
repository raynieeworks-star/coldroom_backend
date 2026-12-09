import mongoose from 'mongoose';

const storageSchema = new mongoose.Schema(
    {
        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Booking',
            required: true,
            unique: true,
        },

        facility: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Facility',
            required: true,
        },

        farmer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        quantityKg: {
            type: Number,
            required: true,
            min: 0,
        },

        status: {
            type: String,
            enum: [
                'pending',
                'checked_in',
                'checkout_requested',
                'checked_out',
            ],
            default: 'pending',
        },

        checkin: {
            at: Date,
            by: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
            agreedQuantityKg: {
                type: Number,
                min: 0,
            },
            discrepancyKg: Number,
            discrepancyNote: {
                type: String,
                trim: true,
                maxlength: 1000,
            },
        },

        checkout: {
            at: Date,
            by: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
        },
    
        extensionRequest: {
            newEndDate: {
                type: Date,
            },
            status: {
                type: String,
                enum: ['pending', 'approved', 'rejected'],
                default: 'pending',
            },
            requestedAt: {
                type: Date,
            },
            reviewedAt: {
                type: Date,
            },
            reviewedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            }
    },
},
    { timestamps: true }
);

storageSchema.index({ facility: 1, status: 1, createdAt: -1 });
storageSchema.index({ farmer: 1, createdAt: -1 });

export default mongoose.model('Storage', storageSchema);