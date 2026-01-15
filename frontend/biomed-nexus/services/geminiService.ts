import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || "";

// Ensure we only create the client if the key is present to avoid errors on init
// In a real scenario, we might want to handle missing keys more gracefully in the UI
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const streamChatResponse = async function* (
  history: { role: string; parts: { text: string }[] }[],
  newMessage: string
) {
  if (!ai) {
    yield "Error: API_KEY is missing in the environment.";
    return;
  }

  try {
    const chat = ai.chats.create({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: `You are the BioMed Nexus AI, a sophisticated and helpful teaching assistant for Biomedical Engineering. 
        You have access to knowledge about Medical Imaging, Signal Processing, Biomechanics, Electronics, and Healthcare Technology Management. 
        Provide clear, concise, and academic explanations suitable for engineering students and professionals.
        If asked about specific modules in this app, assume the titles provided in the prompt are available tools.`,
      },
      history: history.map(h => ({
        role: h.role,
        parts: h.parts
      }))
    });

    const response = await chat.sendMessageStream({ message: newMessage });

    for await (const chunk of response) {
        if (chunk.text) {
            yield chunk.text;
        }
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    yield "Sorry, I encountered an error while processing your request. Please try again.";
  }
};
