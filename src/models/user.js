//Defines user account, authentication,role, and profile fields

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
      name: {type: string, required:true, trim: true},
      email: {type: string, required: true, unique: true, lowercase: true, trim: true},
      phone: {type: string, required: true, unique:true, trim: true},
      passwordHassh: {type: string, required: true, select: false},
      
      role:{
        type: string,
        enum: ['farmer', 'trader', 'operator', 'attendant'],
        required: true,
      },

      status: {
        type: string,
        enum: ['pending', 'verified', 'approved', 'rejected'],
       default:'pending',
      },

      isVerified: {type: Boolean, default: false},
      verificationCode: {type: string, select: false},
      verificationCodeExpiry: {type: date, select: false},
      region: {type: string, trim: true},
      facility: {type:mongoose.Schema.Types.ObjectId, ref: 'facility'},
      inviter: {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
      resetToken: {type: string, select:false},
      resetTokenExpiry: {type: date, select: false},
      walletBalance: {type: Number, default: 0, min: 0},
    },
      {timestamps: true}

);

export default mongoose.model('user', userSchema);