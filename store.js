import mongoose from 'mongoose';

export const mem = {
  meetings: new Set(),
  transcripts: new Map()
};

export let DB_ENABLED = false;

export async function initDB() {
  try {
    if (!process.env.MONGODB_URI) {
      DB_ENABLED = false;
      return;
    }
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: 'no-language-barrier'
    });
    DB_ENABLED = mongoose.connection.readyState === 1;
  } catch (_e) {
    DB_ENABLED = false;
  }
}

