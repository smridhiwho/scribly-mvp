import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.REACT_APP_GEMINI_API_KEY);

// Categorize scribble using Gemini
export async function categorizeScribble(content) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    const prompt = `Analyze this text and categorize it into ONE of these categories:
- "tbr" (To Be Read): URLs, articles, videos, content to consume later
- "reminder": Tasks, deadlines, things to do, appointments
- "idea": Creative thoughts, brainstorming, random ideas
- "custom": Everything else that doesn't fit above

Text: "${content}"

Respond with ONLY the category name (tbr, reminder, idea, or custom) and nothing else.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const category = response.text().trim().toLowerCase();
    
    // Validate category
    const validCategories = ['tbr', 'reminder', 'idea', 'custom'];
    return validCategories.includes(category) ? category : 'custom';
    
  } catch (error) {
    console.error('Gemini categorization error:', error);
    return 'custom'; // Fallback
  }
}

// Extract URLs from text
export function extractUrls(text) {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return text.match(urlRegex) || [];
}

// Generate daily digest using Gemini
export async function generateDigest(scribbles) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    // Group by category
    const grouped = {
      tbr: scribbles.filter(s => s.category === 'tbr'),
      reminder: scribbles.filter(s => s.category === 'reminder'),
      idea: scribbles.filter(s => s.category === 'idea'),
      custom: scribbles.filter(s => s.category === 'custom')
    };
    
    const prompt = `Create a friendly, concise daily digest email for these scribbles:

📚 TO READ (${grouped.tbr.length} items):
${grouped.tbr.map(s => `- ${s.content}`).join('\n')}

⏰ REMINDERS (${grouped.reminder.length} items):
${grouped.reminder.map(s => `- ${s.content}`).join('\n')}

💡 IDEAS (${grouped.idea.length} items):
${grouped.idea.map(s => `- ${s.content}`).join('\n')}

🧾 OTHER (${grouped.custom.length} items):
${grouped.custom.map(s => `- ${s.content}`).join('\n')}

Create a warm, personal email digest. Include:
1. A friendly greeting
2. Summary of each category with highlights
3. Encouraging closing message

Keep it under 300 words. Use markdown formatting.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
    
  } catch (error) {
    console.error('Digest generation error:', error);
    return null;
  }
}

// Voice transcription using Gemini (multimodal)
export async function transcribeAudio(audioBlob) {
  try {
    // Convert blob to base64
    const reader = new FileReader();
    const base64Audio = await new Promise((resolve) => {
      reader.onloadend = () => resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(audioBlob);
    });
    
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    // Note: As of now, Gemini Pro doesn't support audio directly
    // For MVP, recommend using Web Speech API or Google Cloud Speech-to-Text
    // This is a placeholder for when Gemini supports audio
    
    throw new Error('Use Web Speech API for MVP - see frontend code');
    
  } catch (error) {
    console.error('Audio transcription error:', error);
    throw error;
  }
}
