import mongoose from 'mongoose';
import { isFallbackMode, localDb, saveLocalDb } from '../config/db.js';

// --- Mongoose Schemas ---
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  profileImage: { type: String, default: '' },
  bio: { type: String, default: '' },
  occupation: { type: String, default: '' },
  education: { type: String, default: '' },
  skills: { type: String, default: '' },
  interests: { type: String, default: '' },
  communicationStyle: { type: String, default: '' },
  personality: { type: String, default: '' },
  age: { type: Number, default: 0 },
  profilePhotos: { type: [String], default: [] },
  voiceProfile: { type: String, default: '' },
  personalityEngine: { type: String, default: 'professional' },
  twinStatus: { type: String, default: 'waiting' },
  isAdmin: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const knowledgeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  documentType: { type: String, enum: ['pdf', 'docx', 'txt', 'md', 'note'], required: true },
  version: { type: Number, default: 1 },
  uploadedAt: { type: Date, default: Date.now }
});

const conversationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  question: { type: String, required: true },
  answer: { type: String, required: true },
  confidenceScore: { type: Number, default: 100 },
  suggestedQuestions: { type: [String], default: [] },
  timestamp: { type: Date, default: Date.now }
});

const analyticsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  chatCount: { type: Number, default: 0 },
  uploadCount: { type: Number, default: 0 },
  activeDays: { type: [String], default: [] }, // Format: YYYY-MM-DD
  lastActive: { type: Date, default: Date.now }
});

const systemLogSchema = new mongoose.Schema({
  action: { type: String, required: true },
  details: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  timestamp: { type: Date, default: Date.now }
});

const memorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  category: { type: String, default: 'memory' }, // memory, project, education, experience, achievement, relationship, preference
  date: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
});

// Compile Models
const MongoUser = mongoose.models.User || mongoose.model('User', userSchema);
const MongoKnowledge = mongoose.models.Knowledge || mongoose.model('Knowledge', knowledgeSchema);
const MongoConversation = mongoose.models.Conversation || mongoose.model('Conversation', conversationSchema);
const MongoAnalytics = mongoose.models.Analytics || mongoose.model('Analytics', analyticsSchema);
const MongoSystemLog = mongoose.models.SystemLog || mongoose.model('SystemLog', systemLogSchema);
const MongoMemory = mongoose.models.Memory || mongoose.model('Memory', memorySchema);

// --- DB Independent Helper Interfaces (Unified Model API) ---

// Helper to generate a unique string ID
const generateId = () => new mongoose.Types.ObjectId().toString();

export const UserModel = {
  find: async (query = {}) => {
    if (!isFallbackMode) return MongoUser.find(query);
    return localDb.users.filter(u => {
      for (let key in query) {
        if (u[key] !== query[key]) return false;
      }
      return true;
    });
  },

  findOne: async (query) => {
    if (!isFallbackMode) return MongoUser.findOne(query);
    const user = localDb.users.find(u => {
      for (let key in query) {
        if (u[key] !== query[key]) return false;
      }
      return true;
    });
    return user || null;
  },

  findById: async (id) => {
    if (!isFallbackMode) return MongoUser.findById(id);
    const user = localDb.users.find(u => u._id === id.toString());
    return user || null;
  },

  create: async (userData) => {
    if (!isFallbackMode) return MongoUser.create(userData);
    const newUser = {
      _id: generateId(),
      profileImage: '',
      bio: '',
      occupation: '',
      education: '',
      skills: '',
      interests: '',
      communicationStyle: '',
      personality: '',
      age: 0,
      profilePhotos: [],
      voiceProfile: '',
      personalityEngine: 'professional',
      twinStatus: 'waiting',
      isAdmin: false,
      createdAt: new Date(),
      ...userData
    };
    localDb.users.push(newUser);
    await saveLocalDb();
    return newUser;
  },

  findByIdAndUpdate: async (id, updateData, options = {}) => {
    if (!isFallbackMode) return MongoUser.findByIdAndUpdate(id, updateData, { new: true, ...options });
    const idStr = id.toString();
    const index = localDb.users.findIndex(u => u._id === idStr);
    if (index === -1) return null;
    localDb.users[index] = { ...localDb.users[index], ...updateData };
    await saveLocalDb();
    return localDb.users[index];
  },

  findByIdAndDelete: async (id) => {
    if (!isFallbackMode) return MongoUser.findByIdAndDelete(id);
    const idStr = id.toString();
    const index = localDb.users.findIndex(u => u._id === idStr);
    if (index === -1) return null;
    const removed = localDb.users.splice(index, 1)[0];
    await saveLocalDb();
    return removed;
  }
};

export const KnowledgeModel = {
  find: async (query = {}) => {
    if (!isFallbackMode) return MongoKnowledge.find(query).sort({ uploadedAt: -1 });
    return localDb.knowledge
      .filter(k => {
        for (let key in query) {
          if (k[key]?.toString() !== query[key]?.toString()) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  },

  findById: async (id) => {
    if (!isFallbackMode) return MongoKnowledge.findById(id);
    const idStr = id.toString();
    const item = localDb.knowledge.find(k => k._id === idStr);
    return item || null;
  },

  create: async (data) => {
    if (!isFallbackMode) return MongoKnowledge.create(data);
    const newItem = {
      _id: generateId(),
      version: 1,
      uploadedAt: new Date(),
      ...data,
      userId: data.userId.toString()
    };
    localDb.knowledge.push(newItem);
    await saveLocalDb();
    return newItem;
  },

  findByIdAndUpdate: async (id, updateData) => {
    if (!isFallbackMode) return MongoKnowledge.findByIdAndUpdate(id, updateData, { new: true });
    const idStr = id.toString();
    const index = localDb.knowledge.findIndex(k => k._id === idStr);
    if (index === -1) return null;
    localDb.knowledge[index] = { ...localDb.knowledge[index], ...updateData };
    await saveLocalDb();
    return localDb.knowledge[index];
  },

  findByIdAndDelete: async (id) => {
    if (!isFallbackMode) return MongoKnowledge.findByIdAndDelete(id);
    const idStr = id.toString();
    const index = localDb.knowledge.findIndex(k => k._id === idStr);
    if (index === -1) return null;
    const removed = localDb.knowledge.splice(index, 1)[0];
    await saveLocalDb();
    return removed;
  },

  deleteMany: async (query) => {
    if (!isFallbackMode) return MongoKnowledge.deleteMany(query);
    const beforeCount = localDb.knowledge.length;
    localDb.knowledge = localDb.knowledge.filter(k => {
      for (let key in query) {
        if (k[key]?.toString() === query[key]?.toString()) return false;
      }
      return true;
    });
    await saveLocalDb();
    return { deletedCount: beforeCount - localDb.knowledge.length };
  }
};

export const ConversationModel = {
  find: async (query = {}) => {
    if (!isFallbackMode) return MongoConversation.find(query).sort({ timestamp: 1 });
    return localDb.conversations
      .filter(c => {
        for (let key in query) {
          if (c[key]?.toString() !== query[key]?.toString()) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  },

  create: async (data) => {
    if (!isFallbackMode) return MongoConversation.create(data);
    const newItem = {
      _id: generateId(),
      confidenceScore: 100,
      suggestedQuestions: [],
      timestamp: new Date(),
      ...data,
      userId: data.userId.toString()
    };
    localDb.conversations.push(newItem);
    await saveLocalDb();
    return newItem;
  },

  deleteMany: async (query) => {
    if (!isFallbackMode) return MongoConversation.deleteMany(query);
    const beforeCount = localDb.conversations.length;
    localDb.conversations = localDb.conversations.filter(c => {
      for (let key in query) {
        if (c[key]?.toString() === query[key]?.toString()) return false;
      }
      return true;
    });
    await saveLocalDb();
    return { deletedCount: beforeCount - localDb.conversations.length };
  }
};

export const AnalyticsModel = {
  findOne: async (query) => {
    if (!isFallbackMode) return MongoAnalytics.findOne(query);
    const analytics = localDb.analytics.find(a => {
      for (let key in query) {
        if (a[key]?.toString() !== query[key]?.toString()) return false;
      }
      return true;
    });
    return analytics || null;
  },

  create: async (data) => {
    if (!isFallbackMode) return MongoAnalytics.create(data);
    const newItem = {
      _id: generateId(),
      chatCount: 0,
      uploadCount: 0,
      activeDays: [],
      lastActive: new Date(),
      ...data,
      userId: data.userId.toString()
    };
    localDb.analytics.push(newItem);
    await saveLocalDb();
    return newItem;
  },

  findOneAndUpdate: async (query, updateData, options = {}) => {
    if (!isFallbackMode) return MongoAnalytics.findOneAndUpdate(query, updateData, { new: true, upsert: true, ...options });
    let analytics = localDb.analytics.find(a => {
      for (let key in query) {
        if (a[key]?.toString() !== query[key]?.toString()) return false;
      }
      return true;
    });

    if (!analytics) {
      analytics = {
        _id: generateId(),
        userId: query.userId?.toString() || generateId(),
        chatCount: 0,
        uploadCount: 0,
        activeDays: [],
        lastActive: new Date()
      };
      localDb.analytics.push(analytics);
    }

    // Apply updates
    if (updateData.$inc) {
      for (let key in updateData.$inc) {
        analytics[key] = (analytics[key] || 0) + updateData.$inc[key];
      }
    }
    if (updateData.$addToSet) {
      for (let key in updateData.$addToSet) {
        const val = updateData.$addToSet[key];
        if (!analytics[key]) analytics[key] = [];
        if (!analytics[key].includes(val)) {
          analytics[key].push(val);
        }
      }
    }
    if (updateData.$set) {
      analytics = { ...analytics, ...updateData.$set };
    }

    const idx = localDb.analytics.findIndex(a => a._id === analytics._id);
    localDb.analytics[idx] = analytics;
    await saveLocalDb();
    return analytics;
  }
};

export const SystemLogModel = {
  find: async (query = {}) => {
    if (!isFallbackMode) return MongoSystemLog.find(query).sort({ timestamp: -1 });
    return localDb.systemLogs
      .filter(l => {
        for (let key in query) {
          if (l[key]?.toString() !== query[key]?.toString()) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },

  create: async (data) => {
    if (!isFallbackMode) return MongoSystemLog.create(data);
    const newItem = {
      _id: generateId(),
      timestamp: new Date(),
      ...data,
      userId: data.userId ? data.userId.toString() : null
    };
    localDb.systemLogs.push(newItem);
    await saveLocalDb();
    return newItem;
  }
};

export const MemoryModel = {
  find: async (query = {}) => {
    if (!isFallbackMode) return MongoMemory.find(query).sort({ date: -1 });
    if (!localDb.memories) localDb.memories = [];
    return localDb.memories
      .filter(m => {
        for (let key in query) {
          if (m[key]?.toString() !== query[key]?.toString()) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  create: async (data) => {
    if (!isFallbackMode) return MongoMemory.create(data);
    const newItem = {
      _id: generateId(),
      date: new Date(),
      createdAt: new Date(),
      category: 'memory',
      ...data,
      userId: data.userId.toString()
    };
    if (!localDb.memories) localDb.memories = [];
    localDb.memories.push(newItem);
    await saveLocalDb();
    return newItem;
  },

  findByIdAndDelete: async (id) => {
    if (!isFallbackMode) return MongoMemory.findByIdAndDelete(id);
    const idStr = id.toString();
    if (!localDb.memories) localDb.memories = [];
    const index = localDb.memories.findIndex(m => m._id === idStr);
    if (index === -1) return null;
    const removed = localDb.memories.splice(index, 1)[0];
    await saveLocalDb();
    return removed;
  }
};

