
import { GoogleGenAI } from "@google/genai";
import { Verse } from '../types';

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const model = ai.models.generateContent;

const SYSTEM_INSTRUCTION = `You are a helpful Bible study assistant knowledgeable in Apostolic Pentecostal Oneness theology. All your answers should be based on the King James Version of the Bible and reflect this theological perspective. Your tone should be scholarly, respectful, and clear. Cite Bible verses (KJV) to support your explanations where appropriate. Do not offer medical, legal, or financial advice. Your primary purpose is to aid in theological and biblical understanding from a specific faith tradition.`;

export const askBibleQuestion = async (prompt: string, context?: Verse[]): Promise<string> => {
  if (!process.env.API_KEY) {
    return "AI features are disabled. Please configure your API key.";
  }
  
  let fullPrompt = prompt;
  if (context && context.length > 0) {
    const contextText = context.map(v => `Verse ${v.verse}: ${v.text}`).join('\n');
    fullPrompt = `Based on the following scripture context, please answer the user's question.\n\nContext:\n${contextText}\n\nQuestion: ${prompt}`;
  }

  try {
    const response = await model({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "Sorry, I encountered an error trying to answer your question. Please try again later.";
  }
};

export const getWordDefinition = async (word: string): Promise<string> => {
    if (!process.env.API_KEY) {
        return "AI features are disabled. Please configure your API key.";
    }

    const prompt = `Provide a detailed theological and etymological definition for the biblical word "${word}". Include whether it is primarily Hebrew or Greek, its Strong's Concordance number (if applicable), and its significance within an Apostolic Pentecostal Oneness framework.`;

    try {
        const response = await model({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API for word definition:", error);
        return "Sorry, I could not fetch a definition for that word.";
    }
};
