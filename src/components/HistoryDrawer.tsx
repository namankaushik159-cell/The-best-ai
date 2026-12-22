import React from 'react';
import { X, MessageSquare, Trash2, Plus, Clock } from 'lucide-react';
import { ChatSession } from '../types.ts';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  currentSessionId: string;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  onNewChat: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  sessions,
  currentSessionId,
  onSelectSession,
  onDeleteSession,
  onNewChat,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Body */}
      <div className="relative w-full max-w-sm h-full bg-[#faf8f5] dark:bg-[#1a1917] border-l border-[#e7e1d5] dark:border-[#2d2c27] shadow-xl flex flex-col z-10 transition-transform">
        {/* Header */}
        <div className="p-4 border-b border-[#ece6da] dark:border-[#2b2a25] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#c96442] dark:text-[#da7756]" />
            <h2 className="font-semibold text-sm text-[#23211f] dark:text-[#ece9e2]">
              Chat History
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-[#78736a] hover:text-[#23211f] dark:hover:text-[#ece9e2] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-3 border-b border-[#ece6da] dark:border-[#2b2a25]">
          <button
            onClick={() => {
              onNewChat();
              onClose();
            }}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white dark:bg-[#242320] border border-[#e4ded3] dark:border-[#35332d] text-xs font-medium text-[#2d2a26] dark:text-[#ece8e1] hover:border-[#c96442]/60 hover:shadow-xs transition-all"
          >
            <Plus className="w-3.5 h-3.5 text-[#c96442] dark:text-[#da7756]" />
            <span>Start new conversation</span>
          </button>
        </div>

        {/* Session List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {sessions.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#8c867c] dark:text-[#7d786e]">
              No past conversations saved yet.
            </div>
          ) : (
            sessions.map((session) => {
              const isActive = session.id === currentSessionId;
              return (
                <div
                  key={session.id}
                  onClick={() => {
                    onSelectSession(session.id);
                    onClose();
                  }}
                  className={`group flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-colors text-xs ${
                    isActive
                      ? 'bg-[#f0ebe0] dark:bg-[#2b2a26] text-[#22201d] dark:text-[#ece9e2] font-medium'
                      : 'hover:bg-[#f3eee4] dark:hover:bg-[#24231f] text-[#635f56] dark:text-[#a09b91]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{session.title || 'Untitled conversation'}</span>
                  </div>
                  <button
                    onClick={(e) => onDeleteSession(session.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-[#938e83] hover:text-[#c96442] dark:hover:text-[#da7756] transition-opacity"
                    title="Delete session"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
