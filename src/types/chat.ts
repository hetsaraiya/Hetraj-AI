export interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: Date;
}

export interface ChatRequest {
  messages: { role: string; content: string }[];
  model?: string;
}

export const AVAILABLE_MODELS = [
  { id: "meta-llama/llama-4-scout-17b-16e-instruct", name: "Llama 4 Scout" },
  { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B" },
  { id: "mixtral-8x7b-32768", name: "Mixtral 8x7B" },
  { id: "gemma2-9b-it", name: "Gemma 2 9B" },
] as const;
