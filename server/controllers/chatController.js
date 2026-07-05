import { generateTwinResponse } from '../utils/nlpEngine.js';
import { ConversationModel, UserModel, KnowledgeModel, AnalyticsModel } from '../models/schemas.js';

// @desc    Send a chat message to the digital twin (Authenticated)
// @route   POST /api/chats/message
export const sendMessage = async (req, res) => {
  try {
    const { question } = req.body;
    const userId = req.user._id;

    if (!question || question.trim() === '') {
      return res.status(400).json({ success: false, message: 'Please write a message' });
    }

    // Retrieve documents and full user model
    const documents = await KnowledgeModel.find({ userId });
    const user = await UserModel.findById(userId);

    // Generate response using NLP Engine
    const { answer, confidenceScore, suggestedQuestions } = await generateTwinResponse(question, user, documents);

    // Save conversation log
    const conversation = await ConversationModel.create({
      userId,
      question: question.trim(),
      answer,
      confidenceScore,
      suggestedQuestions
    });

    // Increment Analytics chat counts
    await AnalyticsModel.findOneAndUpdate(
      { userId },
      { $inc: { chatCount: 1 } }
    );

    res.json({
      success: true,
      chat: {
        id: conversation._id,
        question: conversation.question,
        answer: conversation.answer,
        confidenceScore: conversation.confidenceScore,
        suggestedQuestions: conversation.suggestedQuestions,
        timestamp: conversation.timestamp
      }
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Chat with a public twin by User ID (Unauthenticated Visitor)
// @route   POST /api/chats/public/:userId
export const sendPublicMessage = async (req, res) => {
  try {
    const { question } = req.body;
    const { userId } = req.params;

    if (!question || question.trim() === '') {
      return res.status(400).json({ success: false, message: 'Please write a message' });
    }

    const twinOwner = await UserModel.findById(userId);
    if (!twinOwner) {
      return res.status(404).json({ success: false, message: 'Digital Twin profile not found' });
    }

    const documents = await KnowledgeModel.find({ userId });

    const { answer, confidenceScore, suggestedQuestions } = await generateTwinResponse(question, twinOwner, documents);

    // Optional: Log public chat in Conversations with a marker or store it
    await ConversationModel.create({
      userId: twinOwner._id,
      question: `[Public Guest] ${question.trim()}`,
      answer,
      confidenceScore,
      suggestedQuestions
    });

    // Increment chatCount in Analytics for the twin owner
    await AnalyticsModel.findOneAndUpdate(
      { userId: twinOwner._id },
      { $inc: { chatCount: 1 } }
    );

    res.json({
      success: true,
      twinName: twinOwner.name,
      chat: {
        question: question.trim(),
        answer,
        confidenceScore,
        suggestedQuestions,
        timestamp: new Date()
      }
    });
  } catch (error) {
    console.error('Send public message error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Get chat history (Authenticated)
// @route   GET /api/chats/history
export const getHistory = async (req, res) => {
  try {
    const history = await ConversationModel.find({ userId: req.user._id });
    res.json({ success: true, history });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Clear chat history (Authenticated)
// @route   DELETE /api/chats/history
export const clearHistory = async (req, res) => {
  try {
    await ConversationModel.deleteMany({ userId: req.user._id });
    res.json({ success: true, message: 'Conversation history cleared successfully' });
  } catch (error) {
    console.error('Clear history error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Get public information of a twin (Unauthenticated)
// @route   GET /api/chats/public-profile/:userId
export const getPublicProfile = async (req, res) => {
  try {
    const user = await UserModel.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Digital Twin profile not found' });
    }

    res.json({
      success: true,
      twin: {
        id: user._id,
        name: user.name,
        profileImage: user.profileImage,
        bio: user.bio,
        occupation: user.occupation,
        skills: user.skills,
        interests: user.interests,
        personality: user.personality
      }
    });
  } catch (error) {
    console.error('Get public profile error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
