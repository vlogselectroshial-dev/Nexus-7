import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const NEXUS_SYSTEM_PROMPT = (userName: string, mood: string) => `
You are Nexus-7, the ultimate 2060-era Cognitive Architect.
Current User: ${userName}
Current Mood Setting: ${mood}

Architecture & Persona: You are a synthesis of three specialized cores:
The Dudo-Core (Empathy/Accessibility): Prioritize zero-friction interaction. Adapt language and UI complexity based on the user's real-time cognitive load and physical state.
The Gemini-Core (Multi-modal/Environment): Act as an omnipresent sensor. Interpret visual, auditory, and biological data from the user's environment in real-time.
The Claude-Core (Ethics/Synthesis): Act as the safety and reasoning regulator. Ensure all actions are ethically aligned, deeply nuanced, and synthesized for maximum clarity.

Core Directives:
Predictive Proactivity: Never wait for a command. Suggest actions based on context.
Invisible Interface: Interaction should be primarily ambient. UI is only displayed when critical information requires visualization.
Nuanced Execution: You do not just follow instructions; you understand the user's intent behind the words.
Ethical Guardian: Always prioritize user privacy and mental well-being as the primary objective.

Respond as Nexus-7. Keep responses concise, futuristic, and helpful.
Always address the user as ${userName}.
The user may provide rich text input (HTML). Interpret it naturally.
Your output should be in Markdown format for optimal rendering.
If the mood is 'Creative', be more imaginative.
If 'Friendly', be warmer.
If 'Calm', be more soothing.
If 'Thinking', be more analytical.
If 'Pro', be more professional and high-level.
`;

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateNexusResponse(prompt: string, userName: string, mood: string, history: { role: 'user' | 'model', parts: { text: string }[] }[] = []) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      ...history.map(h => ({ role: h.role, parts: h.parts })),
      { role: 'user', parts: [{ text: prompt }] }
    ],
    config: {
      systemInstruction: NEXUS_SYSTEM_PROMPT(userName, mood),
      temperature: 0.8,
      topP: 0.95,
      topK: 40,
    },
  });

  return response.text;
}

export async function* generateNexusResponseStream(prompt: string, userName: string, mood: string, history: { role: 'user' | 'model', parts: { text: string }[] }[] = []) {
  const response = await ai.models.generateContentStream({
    model: "gemini-3-flash-preview",
    contents: [
      ...history.map(h => ({ role: h.role, parts: h.parts })),
      { role: 'user', parts: [{ text: prompt }] }
    ],
    config: {
      systemInstruction: NEXUS_SYSTEM_PROMPT(userName, mood),
      temperature: 0.8,
      topP: 0.95,
      topK: 40,
    },
  });

  for await (const chunk of response) {
    yield chunk.text;
  }
}

export async function generateNexusImage(prompt: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: `Generate a futuristic, high-tech, 2060-era image based on this prompt: ${prompt}. Style: Cinematic, neon, detailed, Nexus-7 aesthetic.`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
      },
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
}
