import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import env from '../src/config.js';

let cachedApp = null;

export default async function handler(req, res) {
  try {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
    }
    if (!cachedApp) {
      cachedApp = createApp({
        adminKey: env.ADMIN_API_KEY,
        origins: env.CORS_ORIGIN.split(',').map((x) => x.trim()),
      });
    }
    return cachedApp(req, res);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error', error: e.message });
  }
}