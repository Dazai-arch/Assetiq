import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import mongoose from 'mongoose';
import { User } from './models.js';

const PasswordReset = mongoose.model('PasswordReset', new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  tokenHash: { type: String, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
}));

const router = Router();
const hash = (t) => crypto.createHash('sha256').update(t).digest('hex');
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);
const text = (v) => (typeof v === 'string' ? v.trim() : '');
const bad = (res, message, status = 400) => res.status(status).json({ message });

router.post('/register', wrap(async (req, res) => {
  const name = text(req.body?.name);
  const email = text(req.body?.email).toLowerCase();
  const password = text(req.body?.password);
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return bad(res, 'Enter your name and a valid email');
  if (password.length < 8) return bad(res, 'Password needs at least 8 characters');
  if (await User.exists({ email })) return bad(res, 'An account with this email already exists', 409);
  // New sign-ups can only view. Never take the role from the request.
  await User.create({ name, email, password: await bcrypt.hash(password, 10), role: 'viewer' });
  res.status(201).json({ message: 'Account created. You can log in now.' });
}));

router.post('/forgot', wrap(async (req, res) => {
  const user = await User.findOne({ email: text(req.body?.email).toLowerCase() });
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    await PasswordReset.deleteMany({ userId: user._id });
    await PasswordReset.create({ userId: user._id, tokenHash: hash(token), expiresAt: Date.now() + 15 * 60 * 1000 });
    // Demo only: no email service, so the link is printed in the server terminal
    console.log(`Reset link: ${process.env.CLIENT_URL || 'http://localhost:5173'}/?reset=${token}`);
  }
  // Same reply either way, so nobody can check which emails are registered
  res.json({ message: 'If that account exists, a reset link has been created.' });
}));

router.post('/reset', wrap(async (req, res) => {
  const password = text(req.body?.password);
  if (password.length < 8) return bad(res, 'Password needs at least 8 characters');
  const entry = await PasswordReset.findOneAndDelete({
    tokenHash: hash(text(req.body?.token)), expiresAt: { $gt: new Date() } });
  if (!entry) return bad(res, 'This reset link is invalid or has expired');
  await User.updateOne({ _id: entry.userId }, { password: await bcrypt.hash(password, 10) });
  res.json({ message: 'Password changed. You can log in now.' });
}));

export default router;
