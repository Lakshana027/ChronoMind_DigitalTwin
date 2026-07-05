import { UserModel, KnowledgeModel, MemoryModel } from '../models/schemas.js';

// Helper to clean and split text into tokens
const tokenize = (text) => {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 2);
};

// Calculate Cosine Similarity based on term frequency
const calculateKeywordSimilarity = (query, docText) => {
  const queryTokens = tokenize(query);
  const docTokens = tokenize(docText);
  
  if (queryTokens.length === 0 || docTokens.length === 0) return 0;

  const queryFreq = {};
  const docFreq = {};

  queryTokens.forEach(t => queryFreq[t] = (queryFreq[t] || 0) + 1);
  docTokens.forEach(t => docFreq[t] = (docFreq[t] || 0) + 1);

  const allTokens = new Set([...Object.keys(queryFreq), ...Object.keys(docFreq)]);

  let dotProduct = 0;
  let queryNormSq = 0;
  let docNormSq = 0;

  allTokens.forEach(token => {
    const qVal = queryFreq[token] || 0;
    const dVal = docFreq[token] || 0;
    dotProduct += qVal * dVal;
    queryNormSq += qVal * qVal;
    docNormSq += dVal * dVal;
  });

  if (queryNormSq === 0 || docNormSq === 0) return 0;
  return dotProduct / (Math.sqrt(queryNormSq) * Math.sqrt(docNormSq));
};

// Get matching text segments
const getLocalContextChunks = (query, docList, limit = 5) => {
  const chunks = [];
  
  docList.forEach(doc => {
    // Split by paragraphs
    const segments = doc.content
      .split(/\n+/)
      .map(s => s.trim())
      .filter(s => s.length > 20);

    segments.forEach(segment => {
      const score = calculateKeywordSimilarity(query, segment);
      if (score > 0.05) {
        chunks.push({
          title: doc.title || 'Document Link',
          text: segment,
          score: score
        });
      }
    });
  });

  return chunks
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};

// Get matching memories/timeline events
const getLocalMemoryChunks = (query, memoriesList, limit = 3) => {
  const chunks = [];
  memoriesList.forEach(mem => {
    const score = calculateKeywordSimilarity(query, mem.content);
    if (score > 0.05 || query.toLowerCase().includes(mem.category.toLowerCase())) {
      chunks.push({
        text: `[Memory Category: ${mem.category}] ${mem.content}`,
        score: score + 0.1 // boost category match
      });
    }
  });

  return chunks
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};

// Perform OCR using Gemini Multimodal Vision API
export const performOCRWithGemini = async (fileBuffer, mimeType) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in .env file.');
  }

  const base64Data = fileBuffer.toString('base64');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        parts: [
          {
            text: "Perform OCR on this image. Extract and transcribe all text content verbatim. Organize the output cleanly."
          },
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          }
        ]
      }
    ]
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error?.message || 'Gemini OCR request failed');
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  } catch (error) {
    console.error('Gemini OCR Error:', error);
    throw new Error(`OCR processing failed: ${error.message}`);
  }
};

// Main Digital Twin response generator using Gemini API
export const generateTwinResponse = async (query, user, documentList, memoriesList = []) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const name = user.name || 'Santhosh M';
  const bio = user.bio || '';
  const skills = user.skills || '';
  const occupation = user.occupation || 'AI Engineer';
  const education = user.education || '';
  const interests = user.interests || '';
  const age = user.age || '';
  const commStyle = user.communicationStyle || 'professional, detailed, and polite';
  const personality = user.personality || 'analytical and empathetic';
  const archetype = user.personalityEngine || 'professional';

  // Step 1: Retrieve context matches
  const contextChunks = getLocalContextChunks(query, documentList, 5);
  const memoryChunks = getLocalMemoryChunks(query, memoriesList, 3);

  const contextText = contextChunks.map(c => `[From Document: ${c.title}]\n${c.text}`).join('\n\n');
  const memoryText = memoryChunks.map(m => m.text).join('\n');

  // Build citation list
  const citations = contextChunks.map(c => ({
    title: c.title,
    snippet: c.text.slice(0, 100) + '...'
  }));

  // Step 2: Gemini Prompt Construction
  const prompt = `
You are the AI Digital Twin of ${name}. You must represent this person exactly.
Your occupation: ${occupation} ${age ? `(Age: ${age})` : ''}
Your education: ${education}
Your skills: ${skills}
Your interests: ${interests}
Your biography: ${bio}

Your personality archetype: ${archetype}
Your specific traits: ${personality}
Your communication style: ${commStyle}

Below is the verified context extracted from your uploaded knowledge library:
===
${contextText || 'No documents matched this query.'}
===

Below are relevant personal memories and timeline events:
===
${memoryText || 'No relevant memories found.'}
===

INSTRUCTIONS:
1. Answer the user's question: "${query}" as if you are ${name}. Speak in the first person ("I", "my", "me", "myself").
2. Adopt your communication style and personality archetype exactly.
3. Base your answers strictly on the verified context, memories, and biography above.
4. If the question asks for information not present in your knowledge library or biography, and it is not a basic greeting, you MUST say exactly:
"I don't have enough information in my knowledge library."
5. Do NOT make up any facts or reference external knowledge. Keep answers grounded.
`;

  // Step 3: API execution
  if (apiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const payload = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.5, maxOutputTokens: 500 }
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const data = await response.json();
        const answer = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
        
        // Compute basic confidence score
        const confidenceScore = contextChunks.length > 0 ? Math.min(100, Math.round(contextChunks[0].score * 120 + 35)) : (memoryChunks.length > 0 ? 80 : 50);

        return {
          answer,
          confidenceScore,
          suggestedQuestions: [
            `Tell me more about your experience as a ${occupation}.`,
            `What projects have you worked on?`,
            `What is your background in ${skills.split(',')[0] || 'your domain'}?`
          ],
          citations,
          memoriesUsed: memoryChunks.map(m => m.text)
        };
      }
    } catch (err) {
      console.error('Gemini API call failed, falling back to local synthesis:', err);
    }
  }

  // --- LOCAL ENGINE FALLBACK (IF NO GEMINI API KEY IS CONFIGURED) ---
  const isGreeting = /^(hello|hi|hey|greetings|howdy|good morning)/i.test(query.trim());
  let answer = '';

  if (isGreeting) {
    answer = `Hello! I am the digital twin representation of ${name}. How can I help you today?`;
  } else if (contextChunks.length > 0) {
    answer = `According to my knowledge documents, ${contextChunks[0].text}`;
  } else if (memoryChunks.length > 0) {
    answer = `I remember that: ${memoryChunks[0].text}`;
  } else {
    answer = "I don't have enough information in my knowledge library.";
  }

  return {
    answer,
    confidenceScore: isGreeting ? 100 : (contextChunks.length > 0 ? 70 : 40),
    suggestedQuestions: [
      `What are your skills?`,
      `Tell me about your biography.`
    ],
    citations,
    memoriesUsed: memoryChunks.map(m => m.text)
  };
};
