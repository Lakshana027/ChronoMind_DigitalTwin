import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to fallback database
const dbFilePath = path.join(__dirname, '..', '..', 'database', 'db.json');

// Memory storage for local fallback database
export let isFallbackMode = false;
export let localDb = {
  users: [],
  knowledge: [],
  conversations: [],
  analytics: [],
  systemLogs: [],
  memories: []
};

// Save local DB helper
export const saveLocalDb = async () => {
  try {
    const dir = path.dirname(dbFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    await fs.promises.writeFile(dbFilePath, JSON.stringify(localDb, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write to local database file:', err);
  }
};

// Load local DB helper
const loadLocalDb = () => {
  try {
    if (fs.existsSync(dbFilePath)) {
      const data = fs.readFileSync(dbFilePath, 'utf-8');
      localDb = JSON.parse(data);
      // Ensure all collections exist
      if (!localDb.users) localDb.users = [];
      if (!localDb.knowledge) localDb.knowledge = [];
      if (!localDb.conversations) localDb.conversations = [];
      if (!localDb.analytics) localDb.analytics = [];
      if (!localDb.systemLogs) localDb.systemLogs = [];
      if (!localDb.memories) localDb.memories = [];
    } else {
      saveLocalDb();
    }
  } catch (err) {
    console.error('Failed to read local database, starting with empty DB:', err);
  }
};

export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (mongoUri) {
    try {
      console.log('Attempting to connect to MongoDB Atlas...');
      await mongoose.connect(mongoUri);
      console.log('MongoDB Connected successfully!');
      isFallbackMode = false;
    } catch (error) {
      console.error(`MongoDB Connection Error: ${error.message}`);
      console.log('Falling back to Local JSON Database mode...');
      isFallbackMode = true;
      loadLocalDb();
    }
  } else {
    console.log('No MONGO_URI provided in environment variables.');
    console.log('Initializing in Local JSON Database Mode...');
    isFallbackMode = true;
    loadLocalDb();
  }
};
