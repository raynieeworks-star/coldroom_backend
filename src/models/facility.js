import mongoose from 'mongoose';


const facilitySchema = new mongoose.Schema(
    {
        operator: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true, 
        },
        
        //one facility per operator(remove'unique' if an operator can own several)
        name:{
            type: String,
            required:true,
            trim: true,
        },

        region:{
            type: String,
            required: true,
            trim: true,

        },

        address: {
            type: String,
            required: true,
            trim: true,
        },

        capacityKg:{
            type: Number,
            required:true,
            min: 1,
        },

        //price in kobo(whole number), per kg per day
        priceperKgperDay:{
            type: Number,
            required: true,
            min: 0,
            validate: {
                validator:Number.isInteger,
                message:'{PATH} must be a whole number (in Kobo)',
            },

        },

        acceptedProduce: [{
            type: String,
            trim: true,
        }],

        photos: [{
            type: String,
            trim: true,
        }],

        isAvailable: {
            type: Boolean,
            default: true,

        },

        verificationStatus:{
            type: String,
            enum:['pending', 'approved', 'rejected'],
            default: 'pending',
        },

        rejectReasons:{
            type: String,
            trim: true,
            required(){
                return this.verificationStatus === 'rejected';
            },
        },

        //sum of all ratings and number of ratings; average = ratingAggregate/ratingCount
        ratingAggregate:{
            type: Number,
            default: 0,
            min: 0,

        },

        ratingCount: {
            type: Number,
            default: 0,
            min: 0,
        },

    },
       {timestamps: true}
);

 facilitySchema.index({region:1, isAvailable:1, verificationStatus:1});
 export default mongoose.model('Facility', facilitySchema);