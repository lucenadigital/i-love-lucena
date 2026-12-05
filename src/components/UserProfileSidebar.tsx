'use client';

import { useState } from 'react';
import { CheckCircle2, XCircle, Pencil, Check } from 'lucide-react';
import { useLucenaUser } from '@/lib/useLucenaUser';

export default function UserProfileSidebar({ compact = false }: { compact?: boolean }) {
  const { mounted, nickname, updateNickname, avatar, cycleAvatar, progress } = useLucenaUser();
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState('');

  if (!mounted) {
    if (compact) {
      return (
        <div className="bg-white rounded-xl border border-slate-200 px-3 py-2 flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-slate-200" />
            <div className="h-3.5 bg-slate-200 rounded w-24" />
          </div>
          <div className="h-6 bg-slate-100 rounded-lg w-24" />
        </div>
      );
    }

    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 animate-pulse space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-slate-200" />
          <div className="space-y-1.5 flex-1">
            <div className="h-3.5 bg-slate-200 rounded w-24" />
            <div className="h-2.5 bg-slate-100 rounded w-16" />
          </div>
        </div>
      </div>
    );
  }

  const displayName = nickname.trim() || 'Batang Lucena';

  const startEditing = () => {
    setDraftName(nickname);
    setEditing(true);
  };

  const saveName = (e: React.FormEvent) => {
    e.preventDefault();
    updateNickname(draftName.trim());
    setEditing(false);
  };

  if (compact) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={cycleAvatar}
            title="Tap to change avatar"
            className={`w-8 h-8 rounded-full flex items-center justify-center text-base shrink-0 transition-transform active:scale-95 ${avatar.bg}`}
          >
            {avatar.emoji}
          </button>

          {editing ? (
            <form onSubmit={saveName} className="flex items-center gap-1 flex-1 min-w-0">
              <input
                type="text"
                maxLength={40}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Your nickname"
                autoFocus
                className="w-full px-2 py-0.5 text-sm bg-slate-50 border border-teal-600 rounded-md outline-none"
              />
              <button
                type="submit"
                aria-label="Save nickname"
                className="p-1 text-teal-700 hover:bg-teal-50 rounded shrink-0"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">{displayName}</p>
              <button
                type="button"
                onClick={startEditing}
                aria-label="Edit nickname"
                className="p-0.5 text-slate-400 hover:text-teal-700 transition shrink-0"
              >
                <Pencil className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200/80 text-xs font-extrabold text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            {progress.correctCount}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 border border-rose-200/80 text-xs font-extrabold text-rose-800">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            {progress.wrongCount}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-3">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={cycleAvatar}
          title="Click to change avatar"
          className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 transition-transform active:scale-95 ${avatar.bg}`}
        >
          {avatar.emoji}
        </button>

        <div className="min-w-0 flex-1">
          {editing ? (
            <form onSubmit={saveName} className="flex items-center gap-1">
              <input
                type="text"
                maxLength={40}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Your nickname"
                autoFocus
                className="w-full px-2 py-0.5 text-xs bg-slate-50 border border-teal-600 rounded-md outline-none"
              />
              <button
                type="submit"
                aria-label="Save nickname"
                className="p-1 text-teal-700 hover:bg-teal-50 rounded"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-1 group">
              <p className="text-xs font-bold text-slate-900 truncate">{displayName}</p>
              <button
                type="button"
                onClick={startEditing}
                aria-label="Edit nickname"
                className="p-0.5 text-slate-400 hover:text-teal-700 transition"
              >
                <Pencil className="w-3 h-3" />
              </button>
            </div>
          )}
          <p className="text-[11px] text-slate-500">Lucenahin Trivia Stats</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
        <div className="bg-emerald-50/70 border border-emerald-200/70 rounded-xl px-2.5 py-1.5 flex items-center justify-between">
          <span className="text-[11px] font-medium text-emerald-900 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            Correct
          </span>
          <span className="text-xs font-extrabold text-emerald-800">{progress.correctCount}</span>
        </div>

        <div className="bg-rose-50/70 border border-rose-200/70 rounded-xl px-2.5 py-1.5 flex items-center justify-between">
          <span className="text-[11px] font-medium text-rose-900 flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            Wrong
          </span>
          <span className="text-xs font-extrabold text-rose-800">{progress.wrongCount}</span>
        </div>
      </div>
    </div>
  );
}
