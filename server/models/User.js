import mongoose from 'mongoose';
import bcrypt from 'bcrypt'; // ✅ Required for password hashing & comparison

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false, // ✅ Important for security (hide in queries)
    },
    phone: String,
    bio: String,
    avatar: String,
    role: {
      type: String,
      enum: ['user', 'officer', 'admin'],
      default: 'user',
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    department: {
      type: String,
      required: function () {
        return this.role === 'officer';
      },
    },
    
    // ✅ Add these two lines below:
    resetCode: String,
    resetCodeExpiry: Date,
  },
  {
    timestamps: true,
  }
);
 
// ✅ Method to compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// ✅ Middleware to hash password before saving (only if modified)
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

const User = mongoose.model('User', userSchema);
export default User;
