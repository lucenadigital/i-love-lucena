'use client';

import { useState } from 'react';
import { ThumbsUp } from 'lucide-react';

export type ReactionType = 'like' | 'clap' | 'heart' | 'insightful' | 'laugh';

export const REACTION_OPTIONS: {
  type: ReactionType;
  label: string;
  emoji: string;
  color: string;
}[] = [
  { type: 'like', label: 'Like', emoji: '👍', color: 'text-teal-700' },
  { type: 'clap', label: 'Clap', emoji: '👏', color: 'text-amber-600' },
  { type: 'heart', label: 'Heart', emoji: '❤️', color: 'text-rose-600' },
  { type: 'insightful', label: 'Insightful', emoji: '💡', color: 'text-yellow-600' },
  { type: 'laugh', label: 'Laugh', emoji: '😂', color: 'text-orange-500' },
];

interface PostReactionsProps {
  postId: number;
  activeReaction: ReactionType | null;
  onSelectReaction: (postId: number, type: ReactionType) => void;
}

export default function PostReactions({
  postId,
  activeReaction,
  onSelectReaction,
}: PostReactionsProps) {
  const [isOpen, setIsOpen] = useState(false);

  const activeObj = REACTION_OPTIONS.find((r) => r.type === activeReaction);
  const triggerColor = activeObj ? activeObj.color : 'text-slate-600 hover:text-teal-700';

  const handlePick = (type: ReactionType) => {
    onSelectReaction(postId, type);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={'inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ' + triggerColor}
      >
        {activeObj ? (
          <>
            <span className="text-sm leading-none">{activeObj.emoji}</span>
            <span>{activeObj.label}</span>
          </>
        ) : (
          <>
            <ThumbsUp className="w-3.5 h-3.5 stroke-[1.75]" />
            <span>React</span>
          </>
        )}
      </button>

      {isOpen && (
        <div className="absolute bottom-full left-0 mb-2 z-20 flex items-center gap-1 bg-white px-2 py-1.5 rounded-full shadow-lg border border-slate-200">
          {REACTION_OPTIONS.map((option) => {
            const isSelected = activeReaction === option.type;
            const itemClass =
              'p-1.5 rounded-full hover:bg-slate-100 hover:scale-125 transition-transform flex flex-col items-center ' +
              (isSelected ? 'bg-slate-100 scale-110' : '');

            return (
              <button
                key={option.type}
                type="button"
                onClick={() => handlePick(option.type)}
                title={option.label}
                className={itemClass}
              >
                <span className="text-base leading-none">{option.emoji}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
