import mongoose from "mongoose";

const paymentSchema = new mongoose.schema({

    //Booking this payment belongs to 
    booking:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "booking",
        required: true,
    },

    //storage record, if payments is made after check in 
    storage:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "storage",
    },

    //Farmer or trader making the payment
    farmer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true,
    },

    //Facility receiving the payment 
     facility: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "facility",
        required: true,
     },

     //Amount Paid
     amount: {
        type: Number,
        required: true,
        min: 0,
     },

     //payment method used for the transaction
      method:{
         type: String,
         enum: ["cash", "bank_transfer", "test_gateway"],
         require:true,
      },

      //payment status
      status: {
        type: String,
        enum: ["pending", "confirmed", "failed"],
        default: "pending",
      },

      //Transaction reference from bank or simulated gateway
      transactionReference: {
        type: String,
        trim: true,
      },

      //Receipt issued after payment confirmation
      receiptNumber: {
        type: String,
        unique: true,
        sparse: true,
      },

      //User who recorded the payment
      recordedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref:"User",
      },

      //user who confirmed payments
      verifiedBy:{
        type: mongoose.Schema.Types.ObejectId,
        ref: "User",
      },

      paidAt: {
        type: Date,
      },

      notes:{
        type: String,
        trim: true,

      },
},
     {
        timestamps: true,
     },
);

//Find payments belonging to a farmer
paymentSchema.index({
    farmer:1, createdAt: -1
});

//fnd payments belonging to a facility
paymentSchema.index({
    facility: 1, status: 1
});

const payment = mongoose.models.payment || mongoose.model("Payment", paymentSchema);

export default payment;