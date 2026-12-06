//Defines user account, authentication,role, and profile fields

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
      name: {type: String, required:true, trim: true},
      email: {type: String, required: true, unique: true, lowercase: true, trim: true},
      phone: {type: String, required: true, unique:true, trim: true},
      passwordHash: {type: String, required: true, select: false},
      
      role:{
        type: String,
        enum: ['farmer', 'trader', 'operator', 'attendant'],
        required: true,
      },

      status: {
        type: String,
        enum: ['pending', 'verified', 'approved', 'rejected'],
       default:'pending',
      },

      isVerified: {type: Boolean, default: false},
      verificationCode: {type: String, select: false},
      verificationCodeExpiry: {type: Date, select: false},
      region: {type: String, trim: true},
      facility: {type:mongoose.Schema.Types.ObjectId, ref: 'Facility'},
      inviter: {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
      resetToken: {type: String, select:false},
      resetTokenExpiry: {type: Date, select: false},
      walletBalance: {type: Number, default: 0, min: 0},
    },
      {timestamps: true}

);

export default mongoose.model('User', userSchema);