import { UserModel, KnowledgeModel, ConversationModel, SystemLogModel } from '../models/schemas.js';

// @desc    Get Admin dashboard overview counters and logs
// @route   GET /api/admin/dashboard
export const getAdminDashboard = async (req, res) => {
  try {
    const users = await UserModel.find({});
    const docs = await KnowledgeModel.find({});
    const chats = await ConversationModel.find({});
    const logs = await SystemLogModel.find({});

    const totalUsers = users.length;
    const totalDocs = docs.length;
    const totalChats = chats.length;
    
    // Count active twins (twins with at least a bio or 1 document)
    let activeTwins = 0;
    users.forEach(u => {
      if (u.bio || docs.some(d => d.userId.toString() === u._id.toString())) {
        activeTwins++;
      }
    });

    // Compute mock storage usage (1.2KB per doc content average)
    let totalBytes = 0;
    docs.forEach(d => {
      totalBytes += (d.content ? d.content.length : 0);
    });
    const storageUsageKB = Math.round(totalBytes / 1024 * 10) / 10;

    res.json({
      success: true,
      stats: {
        totalUsers,
        activeTwins,
        totalDocs,
        totalChats,
        storageUsageKB,
        logCount: logs.length
      },
      recentLogs: logs.slice(0, 10)
    });
  } catch (error) {
    console.error('Get admin dashboard error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Get all users in the system
// @route   GET /api/admin/users
export const getUsers = async (req, res) => {
  try {
    const users = await UserModel.find({});
    
    // Format list, removing passwords
    const formatted = users.map(u => ({
      id: u._id,
      name: u.name,
      email: u.email,
      bio: u.bio,
      occupation: u.occupation,
      skills: u.skills,
      isAdmin: u.isAdmin,
      createdAt: u.createdAt
    }));

    res.json({ success: true, users: formatted });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Toggle admin status for a user
// @route   PUT /api/admin/users/:id/role
export const toggleAdminStatus = async (req, res) => {
  try {
    const userToToggle = await UserModel.findById(req.params.id);
    if (!userToToggle) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent revoking oneself
    if (userToToggle._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot change your own admin role.' });
    }

    const updated = await UserModel.findByIdAndUpdate(req.params.id, {
      isAdmin: !userToToggle.isAdmin
    });

    await SystemLogModel.create({
      action: 'ADMIN_ROLE_TOGGLED',
      details: `Admin status toggled for user: ${userToToggle.name}. New status: ${!userToToggle.isAdmin}`,
      userId: req.user._id
    });

    res.json({ success: true, message: 'Role modified successfully', user: updated });
  } catch (error) {
    console.error('Toggle admin status error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Admin deletion of a user (purges documents and chats too)
// @route   DELETE /api/admin/users/:id
export const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    if (userId.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own admin account through management console.' });
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await KnowledgeModel.deleteMany({ userId });
    await ConversationModel.deleteMany({ userId });
    await UserModel.findByIdAndDelete(userId);

    await SystemLogModel.create({
      action: 'ADMIN_USER_PURGED',
      details: `Admin ${req.user.name} purged user: ${user.name}`,
      userId: req.user._id
    });

    res.json({ success: true, message: `Account for ${user.name} and all data has been permanently deleted.` });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Get all files in the system globally (Admin monitor)
// @route   GET /api/admin/documents
export const getAllSystemDocuments = async (req, res) => {
  try {
    const docs = await KnowledgeModel.find({});
    const users = await UserModel.find({});

    const formattedDocs = docs.map(d => {
      const owner = users.find(u => u._id.toString() === d.userId.toString());
      return {
        id: d._id,
        title: d.title,
        documentType: d.documentType,
        uploadedAt: d.uploadedAt,
        contentLength: d.content ? d.content.length : 0,
        ownerName: owner ? owner.name : 'Unknown User',
        ownerEmail: owner ? owner.email : 'N/A'
      };
    });

    res.json({ success: true, documents: formattedDocs });
  } catch (error) {
    console.error('Get system docs error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
