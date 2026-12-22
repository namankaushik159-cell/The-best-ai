import React, { useState } from 'react';
import { Plus, Sun, Moon, History, Download, Check, Trash2 } from 'lucide-react';
import { ClaudeLogo } from './ClaudeLogo.tsx';

interface HeaderProps {
  darkMode: boolean;
  onToggleTheme: () => void;
  onNewChat: () => void;
  onClearChat: () => void;
  onToggleHistory: () => void;
  onExportChat: () => void;
  hasMessages: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  darkMode,
  onToggleTheme,
  onNewChat,
  onClearChat,
  onToggleHistory,
  onExportChat,
  hasMessages,
}) => {
  const [copiedExport, setCopiedExport] = useState(false);

  const handleExport = () => {
    onExportChat();
    setCopiedExport(true);
    setTimeout(() => setCopiedExport(false), 2000);
  };

  return (
    <header className="sticky top-0 z-20 w-full bg-[#faf8f5]/90 dark:bg-[#181816]/90 backdrop-blur-md border-b border-[#ece7de] dark:border-[#2a2924] transition-colors">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Left: Brand & Model Identifier */}
        <div className="flex items-center gap-3">
          <button
            onClick={onNewChat}
            className="flex items-center gap-2 group text-left cursor-pointer focus:outline-none"
            title="Start new chat"
          >
            <div className="w-7 h-7 rounded-lg bg-[#f0eae0] dark:bg-[#282622] border border-[#e5dfd3] dark:border-[#383630] flex items-center justify-center text-[#c96442] dark:text-[#da7756] transition-transform group-hover:scale-105">
              <ClaudeLogo size={16} />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-semibold text-sm sm:text-base tracking-tight text-[#1e1d1b] dark:text-[#ece9e2]">
                The Best AI
              </span>
              <span className="text-[11px] font-mono text-[#8a857b] dark:text-[#88837a]">
                Pro
              </span>
            </div>
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* New Chat Button */}
          <button
            onClick={onNewChat}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#4a4740] dark:text-[#cfcac0] hover:bg-[#ede7dd] dark:hover:bg-[#282723] transition-colors"
            title="Start a new chat session"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New chat</span>
          </button>

          {/* Clear Current Chat */}
          {hasMessages && (
            <button
              onClick={onClearChat}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#7a7469] dark:text-[#918c81] hover:text-[#c96442] dark:hover:text-[#da7756] hover:bg-[#ede7dd] dark:hover:bg-[#282723] transition-colors"
              title="Clear current messages"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Clear</span>
            </button>
          )}

          {/* Export Chat */}
          {hasMessages && (
            <button
              onClick={handleExport}
              className="p-1.5 rounded-lg text-[#666259] dark:text-[#a09b90] hover:bg-[#ede7dd] dark:hover:bg-[#282723] transition-colors"
              title="Export chat as Markdown"
            >
              {copiedExport ? (
                <Check className="w-4 h-4 text-[#59ba73]" />
              ) : (
                <Download className="w-4 h-4" />
              )}
            </button>
          )}

          {/* Chat History Drawer Toggle */}
          <button
            onClick={onToggleHistory}
            className="p-1.5 rounded-lg text-[#666259] dark:text-[#a09b90] hover:bg-[#ede7dd] dark:hover:bg-[#282723] transition-colors"
            title="View chat history"
          >
            <History className="w-4 h-4" />
          </button>

          {/* Theme Toggle Button */}
          <button
            onClick={onToggleTheme}
            className="p-1.5 rounded-lg text-[#666259] dark:text-[#a09b90] hover:bg-[#ede7dd] dark:hover:bg-[#282723] transition-colors"
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-[#e6b450]" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
