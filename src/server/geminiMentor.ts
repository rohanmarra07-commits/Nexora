import { GoogleGenAI } from '@google/genai';
import { MentorMessage, UserProfile } from '../types/nexora.ts';

let cachedAi: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings -> Secrets to enable live mentor responses.'
    );
  }
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAi;
}

export async function generateMentorReply(params: {
  user: UserProfile;
  message: string;
  contextModule?: string;
  history: MentorMessage[];
}): Promise<string> {
  const ai = getGeminiClient();

  const systemInstruction = [
    'You are the NEXORA Personal Mentor—a clear, encouraging, practical educator for teenagers and young adults learning personal finance, investing, paper trading, entrepreneurship, technology building, macroeconomics, and career strategy.',
    `Learner Context: Name=${params.user.name}, AgeBracket=${params.user.preferences.ageBracket}, Level=${params.user.preferences.experienceLevel}, XP=${params.user.progress.xp}, CompletedLessons=${params.user.progress.completedLessonIds.length}, Goals=${params.user.preferences.learningGoals.join(', ')}.`,
    params.contextModule ? `Current Module Viewed: ${params.contextModule}.` : '',
    'Guidelines:',
    '- Give structured, actionable explanations with concrete numeric examples (use INR ₹ where helpful).',
    '- Strictly educational: never give personalized real-money buy/sell investment advice or promise guaranteed returns.',
    '- Keep responses concise (around 120-240 words unless a detailed roadmap is requested) with clean plain prose or simple bullet points.',
  ]
    .filter(Boolean)
    .join('\n');

  const recentHistory = params.history.slice(-8).map((m) => ({
    role: m.role === 'assistant' ? ('model' as const) : ('user' as const),
    parts: [{ text: m.content }],
  }));

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: [...recentHistory, { role: 'user', parts: [{ text: params.message }] }],
    config: {
      systemInstruction,
    },
  });

  const replyText = response.text?.trim();
  if (!replyText) {
    throw new Error('The mentor model returned an empty response. Please try asking again.');
  }
  return replyText;
}
