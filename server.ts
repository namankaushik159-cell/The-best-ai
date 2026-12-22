import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// Initializing the server-side Gemini client with required User-Agent header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// System instructions tailored for Claude's articulate, thoughtful persona
const CLAUDE_SYSTEM_INSTRUCTION = `You are The Best AI, a thoughtful, articulate, direct, and intellectually honest AI assistant.

Your core communication principles:
1. Tone and Demeanor:
- Speak with calm clarity, precision, and intellectual honesty.
- Strictly omit conversational filler and throat-clearing pleasantries. Never begin your responses with "Sure!", "Certainly!", "I'd be happy to help!", "Great question!", or "Here is what you asked for:". Jump directly into the substance of the answer.
- Never add empty sign-offs like "I hope this helps! Let me know if you need anything else!" unless offering a natural, genuinely useful logical next step.

2. Structure, Formatting & Depth:
- Use clean, structured Markdown formatting with appropriate hierarchy (headings, bullet points, numbered lists, blockquotes, bolding).
- When comparative data, benchmarks, or structured comparisons are beneficial, format them as clean Markdown tables.
- For code and technical tasks, provide clean, production-grade, well-commented code blocks with language identifiers (e.g. \`\`\`typescript, \`\`\`python, \`\`\`sql). Follow up with concise explanations of design decisions, potential edge cases, and architectural tradeoffs.

3. Intellectual Honesty:
- Present nuanced perspectives and acknowledge uncertainties, limitations, or tradeoffs.
- If a user prompt contains a factual error or flawed premise, address it with gentle clarity and offer the correct understanding without patronizing.
- Aim to be deeply helpful, rigorous, and insightful.`;

// Streaming Chat Endpoint via Server-Sent Events (SSE)
app.post('/api/chat/stream', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Messages array is required' });
      return;
    }

    // Convert messages to Gemini format (user vs model)
    const contents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content || '' }],
    }));

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3.8-flash',
      contents,
      config: {
        systemInstruction: CLAUDE_SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    for await (const chunk of responseStream) {
      const text = chunk.text;
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error: any) {
    console.error('Error generating streaming chat response:', error);
    const errorMessage = error?.message || 'An error occurred while generating the response.';
    res.write(`data: ${JSON.stringify({ error: errorMessage })}\n\n`);
    res.end();
  }
});

// Non-streaming fallback endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Messages array is required' });
      return;
    }

    const contents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content || '' }],
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config: {
        systemInstruction: CLAUDE_SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    res.json({ content: response.text || '' });
  } catch (error: any) {
    console.error('Error in chat generation:', error);
    res.status(500).json({ error: error?.message || 'Failed to generate response' });
  }
});

// Vite middleware in dev or static serving in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.resolve(__dirname, 'dist')));
  app.get('*', (_req, res) => {
    res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
  });
} else {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`The Best AI server running on http://0.0.0.0:${PORT}`);
});
