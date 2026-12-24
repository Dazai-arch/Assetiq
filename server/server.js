import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import router from './routes.js';
import auth from './auth.js';

const app = express();
app.use(cors(), express.json());
app.use('/api/auth', auth);
app.use('/api', router);

app.use((err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;
  if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
  if (err.name === 'ValidationError') message = Object.values(err.errors).map((e) => e.message).join(', ');
  if (err.name === 'VersionError') [status, message] = [409, 'Asset changed, please reload'];
  if (err.code === 11000) [status, message] = [409, 'Asset tag or serial number already exists'];
  if (status === 500) { console.error(err); message = 'Something went wrong'; }
  res.status(status).json({ message });
});

const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in .env');
await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
