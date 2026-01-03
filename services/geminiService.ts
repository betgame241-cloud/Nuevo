
import { GoogleGenAI } from "@google/genai";

export const generateBio = async (name: string, keywords: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a short, engaging, and professional social media bio for someone named ${name} based on these keywords: ${keywords}. Keep it under 150 characters.`,
    });
    return response.text || "Life is a journey, not a destination.";
  } catch (error) {
    console.error("Error generating bio:", error);
    return "Error generating bio. Please try again.";
  }
};

export const suggestPostContent = async (mood: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Write a short, relatable social media status update for a ${mood} mood. No hashtags.`,
    });
    return response.text || "Having a great day!";
  } catch (error) {
    console.error("Error generating post content:", error);
    return "Something's on my mind...";
  }
};
