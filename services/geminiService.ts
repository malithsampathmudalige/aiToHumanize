import { GoogleGenAI } from "@google/genai";
import { HumanizeSettings } from "../types";

const apiKey = process.env.API_KEY;

// Initialize Gemini client only if API key is present
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const humanizeTextStream = async (
  text: string,
  settings: HumanizeSettings
) => {
  if (!ai) {
    throw new Error("API Key is missing. Please ensure process.env.API_KEY is set.");
  }

  const systemInstruction = `You are a world-class professional editor and ghostwriter. Your specialty is taking text that sounds robotic, AI-generated, or stiff, and rewriting it to sound 100% human.
  
  Guidelines:
  - Focus on nuance, flow, and sentence variety.
  - Avoid repetitive sentence structures.
  - Remove common AI tropes (e.g., "In conclusion," "It is important to note," "delves into," "tapestry," "testament").
  - Use contractions where appropriate for the tone.
  - Inject personality and warmth unless the tone is strictly academic.
  - Ensure the core meaning remains unchanged, but the delivery is transformed.
  `;

  const prompt = `
    Please rewrite the following text to sound more human.
    
    Settings:
    - Tone: ${settings.tone}
    - Complexity: ${settings.complexity}
    - Add Idioms: ${settings.addIdioms ? 'Yes (use natural idioms sparingly)' : 'No'}
    - Vary Sentence Length: ${settings.varySentenceLength ? 'High variety' : 'Standard'}
    
    Original Text:
    """
    ${text}
    """
    
    Return only the rewritten text. Do not add conversational filler like "Here is the rewritten text".
  `;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.9, // Slightly higher temperature for more creative/human variance
      },
    });

    return responseStream;
  } catch (error) {
    console.error("Error calling Gemini:", error);
    throw error;
  }
};
