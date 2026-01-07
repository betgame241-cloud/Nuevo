import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateHorrorCaption = async (topic: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a short, spooky, and engaging social media caption (in Spanish) for a makeup artist who tells horror stories. The topic is: "${topic}". Keep it under 50 words. Add emojis.`,
      config: {
        temperature: 0.8,
      }
    });
    return response.text || "";
  } catch (error) {
    console.error("Error generating caption:", error);
    return "Hoy les traigo una historia que no los dejará dormir... 👻💄";
  }
};