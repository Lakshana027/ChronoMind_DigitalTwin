import assert from 'assert';
import { getEmbedding, generateTwinResponse } from '../utils/nlpEngine.js';
import { connectDB, isFallbackMode } from '../config/db.js';
import { UserModel, KnowledgeModel, ConversationModel } from '../models/schemas.js';

const runTests = async () => {
  console.log('=================================================');
  console.log(' Starting ChronoMind API & NLP Verification Suite');
  console.log('=================================================');

  try {
    // 1. Database Init Check
    await connectDB();
    console.log(`[PASS] DB initialized successfully. Fallback Mode active: ${isFallbackMode}`);

    // 2. User Mock CRUD Check
    console.log('Testing User creation...');
    const testUser = await UserModel.create({
      name: 'Verification Bot',
      email: 'test-verify@chronomind.com',
      password: 'hashedpassword123',
      bio: 'A simple automated test bot verifying ChronoMind endpoints.',
      skills: 'Testing, Debugging, Assertion validations',
      occupation: 'Verification Engineer',
      isAdmin: false
    });

    assert.ok(testUser._id, 'Created user should possess a valid ID');
    assert.strictEqual(testUser.name, 'Verification Bot', 'Created user name should match');
    console.log(`[PASS] User creation validated. Test user ID: ${testUser._id}`);

    // 3. Document Creation Check
    console.log('Testing Knowledge base uploads...');
    const testDoc = await KnowledgeModel.create({
      userId: testUser._id,
      title: 'verification_guide.txt',
      content: 'ChronoMind supports local cosine similarity matching. This is a text block discussing RAG integration verification parameters.',
      documentType: 'txt'
    });

    assert.ok(testDoc._id, 'Document should possess a valid ID');
    assert.strictEqual(testDoc.documentType, 'txt', 'Mime/document type should match');
    console.log(`[PASS] Knowledge document upload validated. Doc ID: ${testDoc._id}`);

    // 4. Similarity Matching Check
    console.log('Testing NLP / RAG response generator...');
    
    // Test greeting response
    const greetRes = await generateTwinResponse('Hello twin!', testUser, [testDoc]);
    assert.ok(greetRes.answer, 'Greeting response should not be empty');
    assert.strictEqual(greetRes.confidenceScore, 100, 'Greeting confidence should be 100');
    console.log('[PASS] Conversational greeting response validated.');

    // Test context match response
    const contextRes = await generateTwinResponse('Tell me about verification parameters', testUser, [testDoc]);
    assert.ok(contextRes.answer, 'Context answer should not be empty');
    assert.ok(contextRes.confidenceScore > 40, 'Context search confidence should be high for keyword match');
    console.log(`[PASS] Context similarity search validated. Response: "${contextRes.answer.slice(0, 50)}..." (Confidence: ${contextRes.confidenceScore}%)`);

    // Test low confidence refuse response
    const refuseRes = await generateTwinResponse('What is the weather in Paris?', testUser, [testDoc]);
    assert.ok(refuseRes.answer.includes('apologize') || refuseRes.answer.includes('don\'t have'), 'Twin should refuse low-confidence unrelated queries');
    console.log(`[PASS] Polite context boundary check validated.`);

    // 5. Cleanup Verification Data
    console.log('Cleaning up verification records...');
    await KnowledgeModel.findByIdAndDelete(testDoc._id);
    await UserModel.findByIdAndDelete(testUser._id);
    console.log('[PASS] Testing data removed successfully.');

    console.log('=================================================');
    console.log(' All ChronoMind Verification Tests Passed! ');
    console.log('=================================================');
    process.exit(0);

  } catch (error) {
    console.error('=================================================');
    console.error(' Verification Suite FAILED!');
    console.error(error);
    console.error('=================================================');
    process.exit(1);
  }
};

runTests();
