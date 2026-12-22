export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  isStreaming?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface SuggestionPrompt {
  id: string;
  title: string;
  subtitle: string;
  prompt: string;
  tag: string;
}
