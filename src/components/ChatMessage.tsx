import React, { useState } from 'react';
import { Copy, Check, RotateCcw, User } from 'lucide-react';
import { Message } from '../types.ts';
import { MarkdownRenderer } from './MarkdownRenderer.tsx';
import { ClaudeLogo } from './ClaudeLogo.tsx';

interface ChatMessageProps {
  message: Message;
  isLastAssistantMessage?: boolean;
  onRetry?: () => void;
  isLoading?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  isLastAssistantMessage = false,
  onRetry,
  isLoading = false,
}) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy message:', err);
    }
  };

  if (isUser) {
    return (
      <div className="flex justify-end mb-6 group">
        <div className="max-w-2xl flex flex-col items-end">
          <div className="bg-[#f0ece3] dark:bg-[#2b2a26] text-[#242220] dark:text-[#ece9e2] px-4 py-3 rounded-2xl rounded-tr-sm border border-[#e5dfd3] dark:border-[#383630] text-sm leading-relaxed whitespace-pre-wrap break-words shadow-xs">
            {message.content}
          </div>
          <div className="flex items-center gap-2 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-[11px] text-[#8e897f]">
            <button
              onClick={handleCopy}
              className="hover:text-[#242220] dark:hover:text-[#ece9e2] transition-colors flex items-center gap-1 p-1 rounded"
              title="Copy message"
            >
              {copied ? <Check className="w-3 h-3 text-[#59ba73]" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3.5 mb-8 group max-w-3xl mx-auto">
      {/* Claude Avatar */}
      <div className="w-8 h-8 rounded-lg bg-[#f4eee6] dark:bg-[#282622] border border-[#e4ded4] dark:border-[#383630] flex items-center justify-center text-[#c96442] dark:text-[#da7756] shrink-0 mt-0.5 shadow-xs">
        <ClaudeLogo size={18} />
      </div>

      {/* Message Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="font-medium text-xs text-[#524e47] dark:text-[#b0aba0]">
            The Best AI
          </span>
          <span className="text-[11px] text-[#9c978d] dark:text-[#736f67]">
            {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {/* Markdown Output */}
        <div className="text-[#262421] dark:text-[#edeae3] leading-relaxed">
          {message.content ? (
            <MarkdownRenderer content={message.content} />
          ) : message.isStreaming ? (
            <div className="flex items-center gap-1.5 py-1 text-sm text-[#8a857b]">
              <span className="inline-block w-2 h-2 rounded-full bg-[#c96442] animate-pulse" />
              <span>Thinking...</span>
            </div>
          ) : null}

          {/* Streaming Cursor */}
          {message.isStreaming && message.content && (
            <span className="inline-block w-1.5 h-4 ml-1 bg-[#c96442] dark:bg-[#da7756] animate-pulse align-middle" />
          )}
        </div>

        {/* Action Controls for Assistant Message */}
        {!message.isStreaming && message.content && (
          <div className="flex items-center gap-3 mt-3 pt-2 text-[11px] text-[#8e897f] dark:text-[#888379] border-t border-transparent group-hover:border-[#ede8df] dark:group-hover:border-[#2f2e29] transition-all">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-[#ede8df] dark:hover:bg-[#282723] hover:text-[#262421] dark:hover:text-[#edeae3] transition-colors"
              title="Copy response"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#59ba73]" />
                  <span className="text-[#59ba73]">Copied response</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy response</span>
                </>
              )}
            </button>

            {isLastAssistantMessage && onRetry && (
              <button
                onClick={onRetry}
                disabled={isLoading}
                className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-[#ede8df] dark:hover:bg-[#282723] hover:text-[#262421] dark:hover:text-[#edeae3] transition-colors disabled:opacity-50"
                title="Regenerate response"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
