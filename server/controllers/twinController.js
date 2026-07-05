import { parseFile } from '../utils/fileParser.js';
import { KnowledgeModel, AnalyticsModel, SystemLogModel, UserModel, MemoryModel } from '../models/schemas.js';
import { generateTwinResponse, performOCRWithGemini } from '../utils/geminiEngine.js';

// @desc    Upload knowledge base document
// @route   POST /api/twins/upload
export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const { originalname, buffer, mimetype } = req.file;
    const ext = originalname.split('.').pop().toLowerCase();
    
    const allowed = ['pdf', 'docx', 'txt', 'md', 'png', 'jpg', 'jpeg', 'webp'];
    if (!allowed.includes(ext)) {
      return res.status(400).json({ 
        success: false, 
        message: `Unsupported file type: .${ext}. Allowed types: PDF, DOCX, TXT, MD, PNG, JPG, JPEG, WEBP` 
      });
    }

    let textContent = '';
    
    // Check if it's an image for OCR
    if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
      textContent = await performOCRWithGemini(buffer, mimetype);
    } else {
      textContent = await parseFile(buffer, mimetype, originalname);
    }

    if (!textContent || textContent.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Uploaded document is empty or could not be parsed' });
    }

    // Save to Knowledge base
    const document = await KnowledgeModel.create({
      userId: req.user._id,
      title: originalname,
      content: textContent,
      documentType: ['png', 'jpg', 'jpeg', 'webp'].includes(ext) ? 'note' : (ext === 'docx' ? 'docx' : ext === 'pdf' ? 'pdf' : ext === 'md' ? 'md' : 'txt')
    });

    // Update User Analytics
    await AnalyticsModel.findOneAndUpdate(
      { userId: req.user._id },
      { $inc: { uploadCount: 1 } }
    );

    await SystemLogModel.create({
      action: 'DOCUMENT_UPLOADED',
      details: `User ${req.user.name} uploaded ${originalname} (${ext})`,
      userId: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Document uploaded and parsed successfully.',
      document: {
        id: document._id,
        title: document.title,
        documentType: document.documentType,
        uploadedAt: document.uploadedAt
      }
    });
  } catch (error) {
    console.error('Document upload error:', error);
    res.status(500).json({ success: false, message: `Failed to process document: ${error.message}` });
  }
};

// @desc    Get user's uploaded documents
// @route   GET /api/twins/documents
export const getDocuments = async (req, res) => {
  try {
    const docs = await KnowledgeModel.find({ userId: req.user._id });
    
    const documentMetadataList = docs.map(d => ({
      id: d._id,
      title: d.title,
      documentType: d.documentType,
      version: d.version,
      uploadedAt: d.uploadedAt,
      contentLength: d.content ? d.content.length : 0
    }));

    res.json({ success: true, documents: documentMetadataList });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Delete a document
// @route   DELETE /api/twins/documents/:id
export const deleteDocument = async (req, res) => {
  try {
    const doc = await KnowledgeModel.findById(req.params.id);
    if (!doc || doc.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Document not found or access denied' });
    }

    await KnowledgeModel.findByIdAndDelete(req.params.id);

    await SystemLogModel.create({
      action: 'DOCUMENT_DELETED',
      details: `User ${req.user.name} deleted document: ${doc.title}`,
      userId: req.user._id
    });

    res.json({ success: true, message: 'Document deleted from digital twin context' });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Rename a knowledge document
export const renameDocument = async (req, res) => {
  try {
    const { title } = req.body;
    if (!title || title.trim() === '') {
      return res.status(400).json({ success: false, message: 'Please provide a valid title' });
    }

    const doc = await KnowledgeModel.findById(req.params.id);
    if (!doc || doc.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Document not found or access denied' });
    }

    const updated = await KnowledgeModel.findByIdAndUpdate(req.params.id, { 
      title: title.trim(),
      version: (doc.version || 1) + 1 
    });

    res.json({ success: true, message: 'Document renamed successfully', document: updated });
  } catch (error) {
    console.error('Rename document error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Create / Add custom FAQ Q&A note
export const addCustomQna = async (req, res) => {
  try {
    const { question, answer } = req.body;

    if (!question || !answer) {
      return res.status(400).json({ success: false, message: 'Please provide both question and answer fields' });
    }

    const contentText = `Question: ${question}\nAnswer: ${answer}`;
    const doc = await KnowledgeModel.create({
      userId: req.user._id,
      title: `Custom Q&A: ${question.slice(0, 30)}...`,
      content: contentText,
      documentType: 'note'
    });

    res.status(201).json({
      success: true,
      message: 'Custom Q&A added to training set.',
      document: {
        id: doc._id,
        title: doc.title,
        documentType: doc.documentType,
        uploadedAt: doc.uploadedAt
      }
    });
  } catch (error) {
    console.error('Add custom Q&A error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Trigger digital twin mock model training
// @route   POST /api/twins/train
export const trainTwin = async (req, res) => {
  try {
    const docs = await KnowledgeModel.find({ userId: req.user._id });
    
    if (docs.length === 0 && (!req.user.bio || req.user.bio.trim() === '')) {
      return res.status(400).json({ 
        success: false, 
        message: 'Training requires at least some personal details (biography) or one uploaded knowledge source.' 
      });
    }

    // Update status to ready
    await UserModel.findByIdAndUpdate(req.user._id, { twinStatus: 'ready' });

    await SystemLogModel.create({
      action: 'TWIN_TRAINING_COMPLETED',
      details: `User ${req.user.name} initialized consciousness. Twin status updated to Ready.`,
      userId: req.user._id
    });

    res.json({
      success: true,
      message: 'Consciousness initialized successfully. Digital twin is now active!'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ==========================================
// MEMORY ENGINE ENDPOINTS
// ==========================================

export const addMemory = async (req, res) => {
  try {
    const { content, category, date } = req.body;
    if (!content) {
      return res.status(400).json({ success: false, message: 'Memory content is required' });
    }

    const memory = await MemoryModel.create({
      userId: req.user._id,
      content,
      category: category || 'memory',
      date: date ? new Date(date) : new Date()
    });

    res.status(201).json({ success: true, memory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMemories = async (req, res) => {
  try {
    const memories = await MemoryModel.find({ userId: req.user._id });
    res.json({ success: true, memories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteMemory = async (req, res) => {
  try {
    const memory = await MemoryModel.findByIdAndDelete(req.params.id);
    if (!memory) {
      return res.status(404).json({ success: false, message: 'Memory event not found' });
    }
    res.json({ success: true, message: 'Memory cleared successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// ELEVENLABS VOICE UPLOAD & CLONING
// ==========================================

export const uploadVoiceSample = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No audio sample uploaded' });
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      // Graceful local simulated voice profile
      await UserModel.findByIdAndUpdate(
        req.user._id, 
        { voiceProfile: 'mock-cloned-voice-id' }
      );
      return res.json({ 
        success: true, 
        message: 'Voice uploaded successfully! (Running in demo mode: Local Speech Synthesis fallback enabled)' 
      });
    }

    // Call ElevenLabs Voice Add API
    const formData = new FormData();
    const blob = new Blob([req.file.buffer], { type: req.file.mimetype });
    formData.append('name', `${req.user.name} Cloned Voice`);
    formData.append('files', blob, req.file.originalname);
    formData.append('description', `Cloned voice of ${req.user.name}`);

    const response = await fetch('https://api.elevenlabs.io/v1/voices/add', {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey
      },
      body: formData
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.detail?.message || 'ElevenLabs cloning request failed');
    }

    const voiceData = await response.json();
    const voiceId = voiceData.voice_id;

    await UserModel.findByIdAndUpdate(req.user._id, { voiceProfile: voiceId });

    res.json({ 
      success: true, 
      message: 'Voice cloned successfully via ElevenLabs!', 
      voiceId 
    });
  } catch (error) {
    console.error('Voice upload error:', error);
    res.status(500).json({ success: false, message: `Failed to clone voice: ${error.message}` });
  }
};

// ==========================================
// RAG INTERACTION & D-ID AVATAR INTEGRATION
// ==========================================

export const askDigitalTwin = async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) {
      return res.status(400).json({ success: false, message: 'Question is required' });
    }

    const user = await UserModel.findById(req.user._id);
    const documents = await KnowledgeModel.find({ userId: req.user._id });
    const memories = await MemoryModel.find({ userId: req.user._id });

    // 1. Generate text answer via Gemini RAG
    const ragResponse = await generateTwinResponse(question, user, documents, memories);
    const answerText = ragResponse.answer;

    let audioUrl = null;
    let videoUrl = null;

    // Increment chat analytics count
    await AnalyticsModel.findOneAndUpdate(
      { userId: req.user._id },
      { $inc: { chatCount: 1 } }
    );

    // 2. D-ID Video Generation (Optional)
    const didKey = process.env.DID_API_KEY;
    
    if (didKey && user.profileImage) {
      try {
        const didResponse = await fetch('https://api.d-id.com/talks', {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${Buffer.from(didKey).toString('base64')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            script: {
              type: 'text',
              input: answerText,
              provider: { type: 'microsoft', voice_id: 'en-US-JennyNeural' }
            },
            source_url: user.profileImage,
            config: {
              fluent: true,
              pad_audio: 0.0
            }
          })
        });

        if (didResponse.ok) {
          const didData = await didResponse.json();
          const talkId = didData.id;

          // Poll for status on server up to 8 seconds
          let isDone = false;
          let attempts = 0;
          while (!isDone && attempts < 8) {
            await new Promise(r => setTimeout(r, 1000));
            const statusResponse = await fetch(`https://api.d-id.com/talks/${talkId}`, {
              headers: {
                'Authorization': `Basic ${Buffer.from(didKey).toString('base64')}`
              }
            });
            if (statusResponse.ok) {
              const statusData = await statusResponse.json();
              if (statusData.status === 'done') {
                videoUrl = statusData.result_url;
                isDone = true;
              } else if (statusData.status === 'error') {
                break;
              }
            }
            attempts++;
          }
        }
      } catch (err) {
        console.error('D-ID Video creation failed:', err);
      }
    }

    res.json({
      success: true,
      answer: answerText,
      confidenceScore: ragResponse.confidenceScore,
      citations: ragResponse.citations,
      memoriesUsed: ragResponse.memoriesUsed,
      suggestedQuestions: ragResponse.suggestedQuestions,
      audioUrl,
      videoUrl
    });
  } catch (error) {
    console.error('Ask digital twin error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// ELEVENLABS AUDIO STREAM GENERATOR
// ==========================================

export const speakResponse = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, message: 'Text is required' });
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;
    const user = await UserModel.findById(req.user._id);
    const voiceId = user.voiceProfile || process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM'; // Rachel voice default

    if (!apiKey) {
      return res.status(400).json({ success: false, message: 'ElevenLabs API key is not configured.' });
    }

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: { stability: 0.5, similarity_boost: 0.75 }
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.detail?.message || 'ElevenLabs TTS generation failed');
    }

    const audioBuffer = await response.arrayBuffer();
    res.setHeader('Content-Type', 'audio/mpeg');
    res.send(Buffer.from(audioBuffer));
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
