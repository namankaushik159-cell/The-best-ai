import React, { useRef, useEffect } from 'react';
import { ArrowUp, Square, Trash2 } from 'lucide-react';

interface ChatInputProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  onClear: () => void;
  isLoading: boolean;
  hasMessages: boolean;
  placeholder?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChange,
  onSubmit,
  onStop,
  onClear,
  isLoading,
  hasMessages,
  placeholder = 'Ask The Best AI anything...',
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-expand textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const newHeight = Math.min(textarea.scrollHeight, 200);
      textarea.style.height = `${Math.max(newHeight, 48)}px`;
    }
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isLoading) {
        onSubmit();
      }
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-4">
      <div className="relative rounded-2xl bg-white dark:bg-[#23221f] border border-[#ded8cd] dark:border-[#383630] focus-within:border-[#c96442] dark:focus-within:border-[#da7756] focus-within:ring-2 focus-within:ring-[#c96442]/20 dark:focus-within:ring-[#da7756]/20 transition-all duration-150 shadow-xs">
        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={1}
          className="w-full px-4 pt-3.5 pb-11 bg-transparent text-[#22201d] dark:text-[#ece9e2] placeholder-[#8f8a80] dark:placeholder-[#78746b] text-sm resize-none focus:outline-none leading-relaxed min-h-[48px] max-h-[200px]"
        />

        {/* Bottom Actions Bar inside container */}
        <div className="absolute left-3 right-3 bottom-2.5 flex items-center justify-between pointer-events-auto">
          {/* Left tools: Clear Chat */}
          <div className="flex items-center gap-1.5">
            {hasMessages && (
              <button
                type="button"
                onClick={onClear}
                disabled={isLoading}
                title="Clear current chat"
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-[#8c877d] hover:text-[#c96442] dark:text-[#827e74] dark:hover:text-[#da7756] hover:bg-[#f6f2ea] dark:hover:bg-[#2b2a26] transition-colors disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px] font-medium">Clear chat</span>
              </button>
            )}
          </div>

          {/* Right tool: Send / Stop button */}
          <div className="flex items-center gap-2">
            {isLoading ? (
              <button
                type="button"
                onClick={onStop}
                title="Stop generating"
                className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#2e2d2a] dark:bg-[#383632] hover:bg-[#3d3b36] text-[#ded9cf] transition-all active:scale-95 shadow-xs"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSubmit}
                disabled={!value.trim()}
                title="Send message (Enter)"
                className={`flex items-center justify-center w-8 h-8 rounded-xl transition-all duration-150 active:scale-95 shadow-xs ${
                  value.trim()
                    ? 'bg-[#c96442] hover:bg-[#b85635] dark:bg-[#da7756] dark:hover:bg-[#c66b4c] text-white cursor-pointer'
                    : 'bg-[#ebe5db] dark:bg-[#2f2e29] text-[#a19c91] dark:text-[#5f5c54] cursor-not-allowed'
                }`}
              >
                <ArrowUp className="w-4 h-4 stroke-[2.4]" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Helper text */}
      <div className="flex items-center justify-between px-2 pt-2 text-[11px] text-[#8e897e] dark:text-[#7d7971]">
        <span>The Best AI can make mistakes. Verify important information.</span>
        <span className="hidden sm:inline">Use Shift + Enter for new lines</span>
      </div>
    </div>
  );
};
