import mongoose from 'mongoose';

const kobo = (extra = {}) => ({
 type: Number,
 validate:{
    validator: Number.isInteger,
    message: '{PATH} must be a whole number (in kobo)',
 },

});

const walletTransactionSchema = new mongoose.Schema(
    {
        user:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        booking:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Booking',
        },

        //The direction of money comes from type,amount is always positive
        type:{
            type: String,
            enum:['refund', 'credit', 'debit'],
            required: true,
        },

        amount:{
            kobo:({
                required:true,
                min: 1,
            }),

            
        },

        balanceAfter:{
            kobo:({
                required: true,
                min:0,
            }),
        },

        isWithdrawable:{
            type:Boolean,
            default: true,
        },

        note:{
            type: String,
            trim: true,
            maxlength: 300,
        },

        //optional payment or withdrawable reference, so retries cant create duplicate
        reference:{
            type: String,
            trim: true,
            unique: true,
            sparse: true,
        },
    
    },

    //A ledger is append only so there is no updatedAt
    {timestamps:{createdAt: true, updatedAt:false}}
    
);

walletTransactionSchema.index({user:1, createdAt: -1});
walletTransactionSchema.index({booking:1});

export default mongoose.model('walletTransaction',walletTransactionSchema);