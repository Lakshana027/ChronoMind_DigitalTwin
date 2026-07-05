import express from 'express';
import multer from 'multer';
import { protect, adminOnly } from '../middleware/auth.js';
import { 
  register, login, getProfile, updateProfile, forgotPassword, deleteAccount 
} from '../controllers/authController.js';
import { 
  uploadDocument, getDocuments, renameDocument, deleteDocument, addCustomQna, trainTwin,
  addMemory, getMemories, deleteMemory, uploadVoiceSample, askDigitalTwin, speakResponse
} from '../controllers/twinController.js';
import { 
  sendMessage, sendPublicMessage, getHistory, clearHistory, getPublicProfile 
} from '../controllers/chatController.js';
import { getUserAnalytics } from '../controllers/analyticsController.js';
import { 
  getAdminDashboard, getUsers, toggleAdminStatus, deleteUser, getAllSystemDocuments 
} from '../controllers/adminController.js';

const router = express.Router();

// Multer memory storage configuration for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // limit 5MB
});

// --- AUTHENTICATION ROUTES ---
router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/forgot-password', forgotPassword);
router.get('/auth/profile', protect, getProfile);
router.put('/auth/profile', protect, updateProfile);
router.delete('/auth/account', protect, deleteAccount);

// --- DIGITAL TWIN / KNOWLEDGE MANAGEMENT ROUTES ---
router.post('/twins/upload', protect, upload.single('file'), uploadDocument);
router.get('/twins/documents', protect, getDocuments);
router.put('/twins/documents/:id', protect, renameDocument);
router.delete('/twins/documents/:id', protect, deleteDocument);
router.post('/twins/qna', protect, addCustomQna);
router.post('/twins/train', protect, trainTwin);

// --- NEW DIGITAL TWIN UPGRADE ROUTES ---
router.post('/twins/memory', protect, addMemory);
router.get('/twins/memories', protect, getMemories);
router.delete('/twins/memories/:id', protect, deleteMemory);
router.post('/twins/voice-upload', protect, upload.single('audio'), uploadVoiceSample);
router.post('/twins/ask', protect, askDigitalTwin);
router.post('/twins/speak', protect, speakResponse);

// --- CHATBOT DIALOG ROUTES ---
router.post('/chats/message', protect, sendMessage);
router.get('/chats/history', protect, getHistory);
router.delete('/chats/history', protect, clearHistory);

// --- PUBLIC SHARABLE LINK CHAT ROUTES ---
router.get('/chats/public-profile/:userId', getPublicProfile);
router.post('/chats/public/:userId', sendPublicMessage);

// --- DASHBOARD ANALYTICS ---
router.get('/analytics', protect, getUserAnalytics);

// --- ADMINISTRATOR SUPERVISION ROUTES ---
router.get('/admin/dashboard', protect, adminOnly, getAdminDashboard);
router.get('/admin/users', protect, adminOnly, getUsers);
router.put('/admin/users/:id/role', protect, adminOnly, toggleAdminStatus);
router.delete('/admin/users/:id', protect, adminOnly, deleteUser);
router.get('/admin/documents', protect, adminOnly, getAllSystemDocuments);

export default router;
