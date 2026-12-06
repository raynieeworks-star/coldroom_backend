import mongoose from 'mongoose';
import { required } from 'zod/mini';

const ratingSchema = new mongoose.Schema(
    {
        booking:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Booking',
            require: true,

        },

        facility:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Facility',
            required: true,
        },

        user:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        score: {
            type: Number,
            required: true,
            min:1,
            max:5,
            validate:{
                validator:{
                    validator: Number.isInteger,
                    message: 'score must be a whole number from 1 to 5',
                },
            
        },
    },

    comment:{
        type: String,
        trim: true,
        maxlength: 1000,
    },

},

    {timestamps: true}

);

//One rating per user for booking
ratingSchema.index({booking:1, user:1}, {unique:true});

//Ratings for this facility, newest first
ratingSchema.index({facility:1, createdAt: -1});