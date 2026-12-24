import mongoose from 'mongoose';
const text = { type: String, trim: true };
const required = { ...text, required: true };

export const User = mongoose.model('User', new mongoose.Schema({
  name: required,
  email: { ...required, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, default: 'admin' },
}));

export const STATUSES = ['Available', 'Assigned', 'Maintenance', 'Retired'];

export const Asset = mongoose.model('Asset', new mongoose.Schema({
  assetName: required,
  assetTag: { ...required, unique: true },
  category: required,
  serialNumber: { ...required, unique: true },
  purchaseDate: {
    type: Date,
    validate: {
      validator: (v) => v === undefined || v <= new Date(),
      message: 'Purchase date cannot be in the future',
    },
  },
  status: { type: String, enum: STATUSES, default: 'Available' },
  assignedTo: { ...text, default: '' },
  department: { ...text, default: '' },
  history: [{ assignedTo: String, department: String, assignedAt: Date, returnedAt: Date }],
}, { timestamps: true }));
