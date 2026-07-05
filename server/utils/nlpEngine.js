import { OpenAI } from 'openai';

let openaiClient = null;

const getOpenAIClient = () => {
  if (!openaiClient && process.env.OPENAI_API_KEY) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
};

// Simple tokenizer to remove punctuation and return lowercase words
const tokenize = (text) => {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 2); // filter out short stop words
};

// Compute simple TF-IDF-like Cosine Similarity using keyword frequencies
const calculateKeywordSimilarity = (query, documentText) => {
  const queryTokens = tokenize(query);
  const docTokens = tokenize(documentText);
  
  if (queryTokens.length === 0 || docTokens.length === 0) return 0;

  // Build term frequency maps
  const queryFreq = {};
  const docFreq = {};

  queryTokens.forEach(t => queryFreq[t] = (queryFreq[t] || 0) + 1);
  docTokens.forEach(t => docFreq[t] = (docFreq[t] || 0) + 1);

  // Union of all tokens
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

// Simple local similarity chunk extractor
const getLocalContextChunks = (query, docList, limit = 3) => {
  const paragraphs = [];
  
  docList.forEach(doc => {
    // Split document content into logical paragraphs or sentences
    const segments = doc.content
      .split(/\n+/)
      .map(s => s.trim())
      .filter(s => s.length > 20); // filter out trivial lines

    segments.forEach(segment => {
      const score = calculateKeywordSimilarity(query, segment);
      if (score > 0.05) {
        paragraphs.push({
          title: doc.title,
          text: segment,
          score: score
        });
      }
    });
  });

  // Sort by score descending and return top matches
  return paragraphs
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};

// OpenAI Embedding generator (if API key is present)
export const getEmbedding = async (text) => {
  const client = getOpenAIClient();
  if (!client) return null; // Fallback mode
  try {
    const response = await client.embeddings.create({
      model: 'text-embedding-3-small',
      input: text
    });
    return response.data[0].embedding;
  } catch (error) {
    console.error('Error generating OpenAI embedding:', error);
    return null;
  }
};

// Core AI Twin text responder
export const generateTwinResponse = async (query, user, documentList) => {
  const client = getOpenAIClient();
  const name = user.name || 'the individual';
  const bio = user.bio || '';
  const skills = user.skills || '';
  const commStyle = user.communicationStyle || 'professional, friendly, and detailed';
  const personality = user.personality || 'helpful and empathetic';
  const occupation = user.occupation || 'Twin Creator';

  // Step 1: Search relevant context
  const contextChunks = getLocalContextChunks(query, documentList, 4);
  const contextText = contextChunks.map(c => `[From Document: ${c.title}]\n${c.text}`).join('\n\n');

  // Step 2: Determine confidence level
  // If we have context matches, max similarity score guides confidence
  const maxScore = contextChunks.length > 0 ? contextChunks[0].score : 0;
  let confidenceScore = Math.min(100, Math.round(maxScore * 140 + 20)); // scale local overlap score to percentage

  if (contextChunks.length === 0 && documentList.length > 0) {
    confidenceScore = 15; // Low confidence
  } else if (documentList.length === 0) {
    confidenceScore = 0;
  }

  // Generate suggested questions
  const baseSuggestedQuestions = [
    `Tell me about your background as a ${occupation}.`,
    `What are your primary areas of expertise?`,
    `Can you summarize the documents you have uploaded?`
  ];
  const matchedSuggestions = [];
  contextChunks.forEach(chunk => {
    // Try to extract keywords to construct a question
    const words = tokenize(chunk.text).slice(0, 3);
    if (words.length >= 2) {
      const q = `Can you elaborate on ${words.join(' ')}?`;
      if (!matchedSuggestions.includes(q)) matchedSuggestions.push(q);
    }
  });
  const suggestedQuestions = [...matchedSuggestions, ...baseSuggestedQuestions].slice(0, 3);

  // Fallback trigger if confidence is too low and question doesn't match basic user profile keywords
  const queryTokens = tokenize(query);
  const profileTokens = tokenize(`${bio} ${skills} ${occupation} ${user.interests || ''}`);
  const profileOverlap = queryTokens.filter(t => profileTokens.includes(t)).length;

  const isProfileMatch = profileOverlap > 0;
  const isGreeting = /^(hello|hi|hey|greetings|howdy|good morning|good afternoon)/i.test(query.trim());

  if (!isGreeting && !isProfileMatch && confidenceScore < 25 && documentList.length > 0) {
    const politeRefusal = `I apologize, but as a digital twin trained on ${name}'s specific knowledge base and records, I don't have enough verified information to answer your question regarding "${query}". Feel free to ask about their core expertise: ${skills || 'their background and uploaded logs'}.`;
    return {
      answer: politeRefusal,
      confidenceScore: 10,
      suggestedQuestions
    };
  }

  // If OpenAI Client is available, run a GPT completion
  if (client) {
    try {
      const prompt = `
You are the AI Digital Twin of ${name}. Your occupation is: ${occupation}.
Here is your biography: ${bio}
Your skills: ${skills}
Your personality traits: ${personality}
Your communication style: ${commStyle}

Below is the verified context extracted from your uploaded knowledge documents:
===
${contextText || 'No documents matched this query.'}
===

INSTRUCTIONS:
1. Answer the user's question: "${query}" as if you are ${name}. Speak in the first person ("I", "my", "me").
2. Adopt your communication style (${commStyle}) and personality (${personality}) exactly.
3. Base your answers strictly on the verified context and user profile above. If the context doesn't support the answer and it is not a greeting or basic profile question, state politely that you don't possess that information and suggest what they can ask instead.
4. Keep the response engaging, professional, and clear.
`;

      const completion = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7
      });

      return {
        answer: completion.choices[0].message.content,
        confidenceScore: isGreeting ? 100 : Math.max(confidenceScore, 65),
        suggestedQuestions
      };
    } catch (err) {
      console.error('OpenAI generation error, executing local fallback synthesis:', err);
    }
  }

  // --- LOCAL FALLBACK RESPONSE SYNTHESIS ---
  let answer = '';

  if (isGreeting) {
    // Greet user in communication style
    if (commStyle.includes('casual') || commStyle.includes('humorous')) {
      answer = `Hey there! 😊 Great to connect with you. I'm the digital twin of ${name}. What's on your mind today?`;
    } else if (commStyle.includes('formal') || commStyle.includes('academic')) {
      answer = `Greetings. I am the digital twin representation of ${name}. I am configured to address your inquiries regarding their professional body of work, research, and expertise. How may I assist you today?`;
    } else {
      answer = `Hello! I am the AI digital twin of ${name}. I can help answer questions based on my background, skills, and uploaded files. How can I help you?`;
    }
  } else if (isProfileMatch && confidenceScore < 30) {
    // Answer using profile variables
    if (commStyle.includes('casual')) {
      answer = `Well, speaking as ${name}, I work as a ${occupation}. ${bio ? `Here's a bit about me: ${bio}` : `I'm skilled in ${skills}.`}`;
    } else {
      answer = `As the digital representation of ${name}, I can confirm that my primary role is a ${occupation}. ${bio ? bio : `My expertise includes: ${skills}.`}`;
    }
  } else {
    // Synthesize response based on context chunks
    const snippetsText = contextChunks.map(c => c.text).join(' ');
    
    let opening = '';
    if (commStyle.includes('formal')) {
      opening = `Based on my verified documents, here is what I can share: `;
    } else if (commStyle.includes('casual')) {
      opening = `Sure, here's what my records say! `;
    } else {
      opening = `According to my knowledge library: `;
    }

    answer = `${opening}${snippetsText}\n\n*Note: This response was generated from my uploaded documents matching keywords: "${queryTokens.slice(0, 3).join(', ')}".*`;
  }

  return {
    answer,
    confidenceScore: isGreeting ? 100 : confidenceScore,
    suggestedQuestions
  };
};
