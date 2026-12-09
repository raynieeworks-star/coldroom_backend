import mongoose from 'mongoose';

const ratingSchema = new mongoose.Schema(
    {
        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Booking',
            required: true,
        },

        facility: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Facility',
            required: true,
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        score: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
            validate: {
                validator: Number.isInteger,
                message: 'score must be a whole number from 1 to 5',
            },
        },

        comment: {
            type: String,
            trim: true,
            maxlength: 1000,
        },
    },
    { timestamps: true }
);

ratingSchema.index({ booking: 1, user: 1 }, { unique: true });
ratingSchema.index({ facility: 1, createdAt: -1 });

export default mongoose.model('Rating', ratingSchema);