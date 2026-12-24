import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Asset, STATUSES } from './models.js';

const router = Router();
const fail = (status, message) => Object.assign(new Error(message), { status });
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);
const FIELDS = ['assetName', 'assetTag', 'category', 'serialNumber', 'purchaseDate', 'status'];
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

router.post('/auth/login', wrap(async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') throw fail(400, 'Email and password are required');
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(password, user.password))) throw fail(401, 'Invalid email or password');
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, name: user.name });
}));

// Every route below needs a valid token
router.use((req, res, next) => {
  try {
    req.user = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch {
    next(fail(401, 'Please log in'));
  }
});

// Viewers can read; only admins can change data
router.use((req, res, next) =>
  next(req.method === 'GET' || req.user.role === 'admin' ? undefined : fail(403, 'Only admins can make changes')));

router.get('/assets', wrap(async (req, res) => {
  const { search, category, status } = req.query;
  const filter = {};
  if (category) filter.category = String(category);
  if (status) filter.status = String(status);
  if (search) filter.assetName = { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  res.json(await Asset.find(filter).sort({ createdAt: -1 }));
}));

router.post('/assets', wrap(async (req, res) => {
  const data = pick(req.body);
  if (data.status === 'Assigned') throw fail(400, 'Use the assign action to assign an asset');
  res.status(201).json(await Asset.create(data));
}));

router.put('/assets/:id', wrap(async (req, res) => {
  const asset = await Asset.findById(req.params.id);
  if (!asset) throw fail(404, 'Asset not found');
  const data = pick(req.body);
  if (data.status && data.status !== asset.status && [data.status, asset.status].includes('Assigned'))
    throw fail(400, 'Use assign or return to change assignment');
  asset.set(data);
  asset.increment(); // makes the save fail if the asset changed meanwhile
  res.json(await asset.save());
}));

router.delete('/assets/:id', wrap(async (req, res) => {
  const deleted = await Asset.findOneAndDelete({ _id: req.params.id, status: { $ne: 'Assigned' } });
  if (!deleted) throw fail(409, 'Asset not found or still assigned');
  res.status(204).end();
}));

router.patch('/assets/:id/assign', wrap(async (req, res) => {
  const assignedTo = String(req.body?.assignedTo ?? '').trim();
  const department = String(req.body?.department ?? '').trim();
  if (!assignedTo || !department) throw fail(400, 'Employee and department are required');
  // Single atomic update: two requests cannot both assign the same asset
  const asset = await Asset.findOneAndUpdate(
    { _id: req.params.id, status: 'Available' },
    { $set: { status: 'Assigned', assignedTo, department },
      $push: { history: { assignedTo, department, assignedAt: new Date() } },
      $inc: { __v: 1 } },
    { new: true });
  if (!asset) throw fail(409, 'Asset is not available');
  res.json(asset);
}));

router.patch('/assets/:id/return', wrap(async (req, res) => {
  const asset = await Asset.findOneAndUpdate(
    { _id: req.params.id, status: 'Assigned' },
    { $set: { status: 'Available', assignedTo: '', department: '', 'history.$[open].returnedAt': new Date() },
      $inc: { __v: 1 } },
    { new: true, arrayFilters: [{ 'open.returnedAt': null }] });
  if (!asset) throw fail(409, 'Asset is not assigned');
  res.json(asset);
}));

router.get('/dashboard', wrap(async (req, res) => {
  const [groups, recent] = await Promise.all([
    Asset.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Asset.find().sort({ createdAt: -1 }).limit(5),
  ]);
  const counts = Object.fromEntries(STATUSES.map((s) => [s, groups.find((g) => g._id === s)?.count ?? 0]));
  res.json({ total: groups.reduce((n, g) => n + g.count, 0), counts, recent });
}));

export default router;
