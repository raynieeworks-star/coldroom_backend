import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
    {
        user:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        title:{
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },

        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },

        type: {
            type: {
              type: String,
              enum: ['general', 'booking', 'payment', 'verification', 'storage'], //adjust to your app
              default: 'general',
            },
            isRead:{
                type: Boolean,
                default: false,
            },

            link: {
                type: String,
                trim: true,
            },
        },

          



    },
       {timestamps: true}


);

//My notifications, unread first, newest first

notificationSchema.index({user:1, isRead:1, createdAt:-1});

//optional: delete notifications automatically after 90 days
notificationSchema.index({createdAt:1}, {expireAfterSeconds: 60 * 60 * 24 * 90});

export default mongoose.model('Notification', notificationSchema);