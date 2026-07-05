import pdf from 'pdf-parse';
import mammoth from 'mammoth';

export const parseFile = async (fileBuffer, mimeType, filename) => {
  try {
    if (mimeType === 'application/pdf' || filename.endsWith('.pdf')) {
      const parsed = await pdf(fileBuffer);
      return parsed.text || '';
    } else if (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
      filename.endsWith('.docx')
    ) {
      const parsed = await mammoth.extractRawText({ buffer: fileBuffer });
      return parsed.value || '';
    } else {
      // Treat as plain text / markdown
      return fileBuffer.toString('utf-8');
    }
  } catch (error) {
    console.error(`Error parsing file ${filename}:`, error);
    throw new Error(`Failed to parse file: ${error.message}`);
  }
};
