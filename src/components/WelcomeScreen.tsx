import React from 'react';
import { Mail, Sparkles, Code2, ArrowUpRight } from 'lucide-react';
import { ClaudeLogo } from './ClaudeLogo.tsx';
import { SuggestionPrompt } from '../types.ts';

interface WelcomeScreenProps {
  onSelectPrompt: (promptText: string) => void;
}

export const SUGGESTIONS: SuggestionPrompt[] = [
  {
    id: 'draft-email',
    title: 'Draft an email',
    subtitle: 'High-impact project update for key stakeholders',
    prompt:
      'Draft a concise, high-impact project update email to leadership summarizing this week\'s launch milestones, two current technical blockers, and next week\'s planned deliverables.',
    tag: 'Writing',
  },
  {
    id: 'explain-concept',
    title: 'Explain a complex concept',
    subtitle: 'Intuitive breakdown with real-world analogies',
    prompt:
      'Explain how Transformer neural network self-attention works. Use an intuitive mental model, then walk through how Query, Key, and Value matrices interact.',
    tag: 'Analysis',
  },
  {
    id: 'review-code',
    title: 'Review code',
    subtitle: 'Audit for edge cases, concurrency, and performance',
    prompt:
      'Review this TypeScript function for potential edge cases, concurrency hazards, and architectural improvements:\n\n```typescript\nasync function syncUserProfile(userId: string, updateData: Partial<UserProfile>) {\n  const existing = await db.users.findById(userId);\n  if (!existing) throw new Error("User record not found");\n  const merged = { ...existing.profile, ...updateData };\n  return await db.users.update(userId, { profile: merged });\n}\n```',
    tag: 'Engineering',
  },
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSelectPrompt }) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getIcon = (id: string) => {
    switch (id) {
      case 'draft-email':
        return <Mail className="w-4 h-4 text-[#c96442] dark:text-[#da7756]" />;
      case 'explain-concept':
        return <Sparkles className="w-4 h-4 text-[#c96442] dark:text-[#da7756]" />;
      case 'review-code':
        return <Code2 className="w-4 h-4 text-[#c96442] dark:text-[#da7756]" />;
      default:
        return <Sparkles className="w-4 h-4 text-[#c96442] dark:text-[#da7756]" />;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] max-w-3xl mx-auto px-4 py-8 text-center animate-fade-in">
      {/* Brand Icon & Welcome Badge */}
      <div className="mb-6 flex items-center justify-center">
        <div className="w-14 h-14 rounded-2xl bg-[#f2ede4] dark:bg-[#282622] border border-[#e5dfd3] dark:border-[#383630] flex items-center justify-center text-[#c96442] dark:text-[#da7756] shadow-sm">
          <ClaudeLogo size={32} />
        </div>
      </div>

      {/* Greeting and Heading */}
      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f1e1d] dark:text-[#ece9e2] mb-3">
        {getGreeting()}, how can I help you today?
      </h1>
      <p className="text-sm sm:text-base text-[#757067] dark:text-[#9f9a8f] max-w-xl mx-auto mb-10 leading-relaxed font-normal">
        Thoughtful, articulate answers with zero conversational filler. Ask anything, draft content, or analyze code.
      </p>

      {/* 3 Quick Suggestion Cards */}
      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3.5 text-left">
        {SUGGESTIONS.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelectPrompt(item.prompt)}
            className="group relative flex flex-col justify-between p-4 rounded-xl bg-white dark:bg-[#22211e] border border-[#e8e3d9] dark:border-[#35332d] hover:border-[#c96442]/60 dark:hover:border-[#da7756]/60 hover:shadow-md transition-all duration-200 cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#c96442]/30"
          >
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#faf7f2] dark:bg-[#2b2a26] border border-[#eae5dc] dark:border-[#3d3b35] flex items-center justify-center">
                  {getIcon(item.id)}
                </div>
                <div className="flex items-center gap-1 text-[11px] font-medium text-[#8c867c] dark:text-[#918c81]">
                  <span>{item.tag}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#8c867c] group-hover:text-[#c96442] dark:group-hover:text-[#da7756] transition-colors" />
                </div>
              </div>
              <h3 className="font-medium text-sm text-[#242321] dark:text-[#edeae3] group-hover:text-[#c96442] dark:group-hover:text-[#da7756] transition-colors mb-1.5">
                {item.title}
              </h3>
              <p className="text-xs text-[#78736a] dark:text-[#9c978b] leading-relaxed line-clamp-2">
                {item.subtitle}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
