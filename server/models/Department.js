import mongoose from 'mongoose';

const officerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true }
});

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  // No officers array here, officers are separate User docs
}, { timestamps: true });

const Department = mongoose.model('Department', departmentSchema );

export default Department ;

