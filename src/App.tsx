import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header.tsx';
import { WelcomeScreen } from './components/WelcomeScreen.tsx';
import { ChatMessage } from './components/ChatMessage.tsx';
import { ChatInput } from './components/ChatInput.tsx';
import { HistoryDrawer } from './components/HistoryDrawer.tsx';
import { Message, ChatSession } from './types.ts';

const STORAGE_KEY_SESSIONS = 'claude_chat_sessions_v1';
const STORAGE_KEY_CURRENT = 'claude_current_session_id_v1';
const STORAGE_KEY_THEME = 'claude_theme_preference_v1';

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Sessions state
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SESSIONS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error loading sessions:', e);
    }
    const initialSession: ChatSession = {
      id: crypto.randomUUID(),
      title: 'New conversation',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    return [initialSession];
  });

  const [currentSessionId, setCurrentSessionId] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_CURRENT);
    if (saved && sessions.some((s) => s.id === saved)) {
      return saved;
    }
    return sessions[0]?.id || crypto.randomUUID();
  });

  // UI States
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Synchronize Dark Mode Class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem(STORAGE_KEY_THEME, 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem(STORAGE_KEY_THEME, 'light');
    }
  }, [darkMode]);

  // Save Sessions to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
      localStorage.setItem(STORAGE_KEY_CURRENT, currentSessionId);
    } catch (e) {
      console.error('Failed to save sessions:', e);
    }
  }, [sessions, currentSessionId]);

  // Current session object
  const currentSession = sessions.find((s) => s.id === currentSessionId) || sessions[0];
  const messages = currentSession?.messages || [];

  // Scroll to bottom when messages update
  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom(isLoading ? 'auto' : 'smooth');
  }, [messages.length, messages[messages.length - 1]?.content]);

  // Helper to update current session's messages
  const updateCurrentMessages = (newMessages: Message[] | ((prev: Message[]) => Message[])) => {
    setSessions((prevSessions) =>
      prevSessions.map((session) => {
        if (session.id === currentSessionId) {
          const updatedMsgs =
            typeof newMessages === 'function' ? newMessages(session.messages) : newMessages;
          
          let title = session.title;
          if ((title === 'New conversation' || !title) && updatedMsgs.length > 0) {
            const firstUserMsg = updatedMsgs.find((m) => m.role === 'user');
            if (firstUserMsg) {
              title = firstUserMsg.content.slice(0, 42).trim() + (firstUserMsg.content.length > 42 ? '...' : '');
            }
          }

          return {
            ...session,
            title,
            messages: updatedMsgs,
            updatedAt: Date.now(),
          };
        }
        return session;
      })
    );
  };

  // Start a new chat session
  const handleNewChat = () => {
    if (isLoading) {
      handleStopGenerating();
    }
    const newSession: ChatSession = {
      id: crypto.randomUUID(),
      title: 'New conversation',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setSessions((prev) => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setInput('');
  };

  // Clear current chat
  const handleClearChat = () => {
    if (isLoading) {
      handleStopGenerating();
    }
    updateCurrentMessages([]);
  };

  // Stop streaming generation
  const handleStopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    updateCurrentMessages((prev) =>
      prev.map((msg, idx) => (idx === prev.length - 1 ? { ...msg, isStreaming: false } : msg))
    );
  };

  // Send message handler (streaming via SSE)
  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = (customPrompt || input).trim();
    if (!textToSend || isLoading) return;

    if (!customPrompt) {
      setInput('');
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: textToSend,
      createdAt: Date.now(),
    };

    const assistantMessageId = crypto.randomUUID();
    const initialAssistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      createdAt: Date.now(),
      isStreaming: true,
    };

    const updatedConversation = [...messages, userMessage];

    // Optimistically update conversation
    updateCurrentMessages([...updatedConversation, initialAssistantMessage]);
    setIsLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: updatedConversation.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}: ${response.statusText}`);
      }

      if (!response.body) {
        throw new Error('ReadableStream not supported by the response.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let assistantText = '';
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;

          const dataPayload = trimmed.replace(/^data:\s*/, '');
          if (dataPayload === '[DONE]') {
            break;
          }

          try {
            const parsed = JSON.parse(dataPayload);
            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (parsed.text) {
              assistantText += parsed.text;
              const currentText = assistantText;
              updateCurrentMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMessageId
                    ? { ...msg, content: currentText, isStreaming: true }
                    : msg
                )
              );
            }
          } catch (e: any) {
            if (e.message && e.message !== 'Unexpected end of JSON input') {
              console.warn('Error parsing SSE chunk:', e.message);
            }
          }
        }
      }

      // Mark streaming as complete
      updateCurrentMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId ? { ...msg, isStreaming: false } : msg
        )
      );
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log('Stream generation aborted by user.');
      } else {
        console.error('Error during streaming chat:', err);
        const errorNote = `\n\n*(Error encountered: ${err?.message || 'Unable to complete response'}.)*`;
        updateCurrentMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? {
                  ...msg,
                  content: msg.content ? msg.content + errorNote : errorNote,
                  isStreaming: false,
                }
              : msg
          )
        );
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  // Retry the last message
  const handleRetryLastMessage = () => {
    if (isLoading || messages.length === 0) return;
    const lastUserIndex = [...messages].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIndex === -1) return;

    const actualUserIdx = messages.length - 1 - lastUserIndex;
    const userPrompt = messages[actualUserIdx].content;

    // Prune messages back to the user prompt
    const pruned = messages.slice(0, actualUserIdx);
    updateCurrentMessages(pruned);
    handleSendMessage(userPrompt);
  };

  // Export current chat as Markdown
  const handleExportChat = () => {
    if (messages.length === 0) return;
    let markdown = `# ${currentSession.title}\n\n`;
    markdown += `*Date: ${new Date(currentSession.createdAt).toLocaleString()}*\n\n---\n\n`;

    messages.forEach((msg) => {
      const sender = msg.role === 'user' ? '### User' : '### The Best AI';
      markdown += `${sender}\n\n${msg.content}\n\n---\n\n`;
    });

    // Copy to clipboard
    navigator.clipboard.writeText(markdown);

    // Also trigger file download
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(currentSession.title || 'chat').replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Delete a session
  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = sessions.filter((s) => s.id !== id);
    if (remaining.length === 0) {
      const fresh: ChatSession = {
        id: crypto.randomUUID(),
        title: 'New conversation',
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setSessions([fresh]);
      setCurrentSessionId(fresh.id);
    } else {
      setSessions(remaining);
      if (currentSessionId === id) {
        setCurrentSessionId(remaining[0].id);
      }
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#faf8f5] dark:bg-[#181816] text-[#242220] dark:text-[#ece9e2] transition-colors">
      {/* Top Navigation Bar */}
      <Header
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((prev) => !prev)}
        onNewChat={handleNewChat}
        onClearChat={handleClearChat}
        onToggleHistory={() => setIsHistoryOpen(true)}
        onExportChat={handleExportChat}
        hasMessages={messages.length > 0}
      />

      {/* Main Conversation Canvas */}
      <main className="flex-1 flex flex-col justify-between max-w-4xl w-full mx-auto px-4 pt-4 pb-2">
        {messages.length === 0 ? (
          <WelcomeScreen onSelectPrompt={(prompt) => handleSendMessage(prompt)} />
        ) : (
          <div className="flex-1 overflow-y-auto py-4 space-y-2">
            {messages.map((message, index) => {
              const isLastAssistant =
                message.role === 'assistant' && index === messages.length - 1;
              return (
                <ChatMessage
                  key={message.id}
                  message={message}
                  isLastAssistantMessage={isLastAssistant}
                  onRetry={handleRetryLastMessage}
                  isLoading={isLoading}
                />
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}

        {/* Input Bar */}
        <div className="sticky bottom-0 bg-[#faf8f5] dark:bg-[#181816] pt-2">
          <ChatInput
            value={input}
            onChange={setInput}
            onSubmit={() => handleSendMessage()}
            onStop={handleStopGenerating}
            onClear={handleClearChat}
            isLoading={isLoading}
            hasMessages={messages.length > 0}
            placeholder={
              messages.length === 0
                ? 'Ask The Best AI anything...'
                : 'Reply to The Best AI...'
            }
          />
        </div>
      </main>

      {/* Slide-over Conversation History */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={(id) => setCurrentSessionId(id)}
        onDeleteSession={handleDeleteSession}
        onNewChat={handleNewChat}
      />
    </div>
  );
}
