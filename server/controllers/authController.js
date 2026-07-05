import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel, KnowledgeModel, ConversationModel, AnalyticsModel, SystemLogModel } from '../models/schemas.js';

const JWT_SECRET = process.env.JWT_SECRET || 'chronomind_secret_key_123';

const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new user
// @route   POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const userExists = await UserModel.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // Check if this is the first user (make them admin) or uses the admin email
    const allUsers = await UserModel.find({});
    const isFirstUser = allUsers.length === 0;
    const isAdminEmail = email.toLowerCase() === 'admin@chronomind.com';
    const isAdmin = isFirstUser || isAdminEmail;

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await UserModel.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      isAdmin,
      skills: 'Digital Twin Customization',
      communicationStyle: 'Friendly and informative',
      personality: 'Empathetic and precise',
      bio: 'Enthusiastic explorer of knowledge legacy technology.'
    });

    // Initialize User Analytics
    await AnalyticsModel.create({
      userId: user._id,
      chatCount: 0,
      uploadCount: 0,
      activeDays: [new Date().toISOString().split('T')[0]]
    });

    await SystemLogModel.create({
      action: 'USER_REGISTERED',
      details: `User ${name} registered. Role: ${isAdmin ? 'Admin' : 'User'}`,
      userId: user._id
    });

    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Internal server error during registration' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await UserModel.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Update active days in analytics
    const today = new Date().toISOString().split('T')[0];
    await AnalyticsModel.findOneAndUpdate(
      { userId: user._id },
      { 
        $addToSet: { activeDays: today },
        $set: { lastActive: new Date() }
      }
    );

    await SystemLogModel.create({
      action: 'USER_LOGIN',
      details: `User ${user.name} logged in.`,
      userId: user._id
    });

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Internal server error during login' });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
export const getProfile = async (req, res) => {
  try {
    const user = await UserModel.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    // Omit password
    const userProfile = { ...user };
    delete userProfile.password;

    res.json({ success: true, user: userProfile });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Update user profile / digital twin definition
// @route   PUT /api/auth/profile
export const updateProfile = async (req, res) => {
  try {
    const { 
      name, bio, occupation, education, skills, interests, 
      communicationStyle, personality, profileImage 
    } = req.body;

    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (bio !== undefined) updateFields.bio = bio;
    if (occupation !== undefined) updateFields.occupation = occupation;
    if (education !== undefined) updateFields.education = education;
    if (skills !== undefined) updateFields.skills = skills;
    if (interests !== undefined) updateFields.interests = interests;
    if (communicationStyle !== undefined) updateFields.communicationStyle = communicationStyle;
    if (personality !== undefined) updateFields.personality = personality;
    if (profileImage !== undefined) updateFields.profileImage = profileImage;

    const updatedUser = await UserModel.findByIdAndUpdate(
      req.user._id,
      updateFields
    );

    await SystemLogModel.create({
      action: 'USER_PROFILE_UPDATED',
      details: `User ${updatedUser.name} updated profile.`,
      userId: req.user._id
    });

    res.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Mock password reset
// @route   POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please specify your registered email' });
    }
    const user = await UserModel.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'No registered account found with that email' });
    }
    // Generate static secure reset sequence for mock testing
    res.json({ 
      success: true, 
      message: 'A simulated password recovery email was triggered. For demonstration, your account password has been temporarily reset to: "TwinPassword123!". Please use it to log in and update your security credentials.'
    });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('TwinPassword123!', salt);
    await UserModel.findByIdAndUpdate(user._id, { password: hashedPassword });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Delete user account
// @route   DELETE /api/auth/account
export const deleteAccount = async (req, res) => {
  try {
    const userId = req.user._id;

    // Delete documents
    await KnowledgeModel.deleteMany({ userId });
    // Delete chat histories
    await ConversationModel.deleteMany({ userId });
    // Delete analytics
    await AnalyticsModel.findOneAndUpdate({ userId }, { chatCount: 0, uploadCount: 0, activeDays: [] });
    // Delete User record
    await UserModel.findByIdAndDelete(userId);

    await SystemLogModel.create({
      action: 'USER_DELETED',
      details: `User account deleted for ID ${userId}`
    });

    res.json({ success: true, message: 'Your account and all trained knowledge vectors have been permanently removed.' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
