'use client';

import { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';
import type { CommunityComment } from '@/lib/community';

const COMMENTS_PER_PAGE = 3;

interface PostCommentsDrawerProps {
  postId: number;
  comments: CommunityComment[];
  nickname: string;
  onNicknameChange: (val: string) => void;
  onCommentAdded: (postId: number, comment: CommunityComment) => void;
}

export default function PostCommentsDrawer({
  postId,
  comments,
  nickname,
  onNicknameChange,
  onCommentAdded,
}: PostCommentsDrawerProps) {
  const [visibleCount, setVisibleCount] = useState(COMMENTS_PER_PAGE);
  const [draft, setDraft] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const displayedComments = comments.slice(0, visibleCount);
  const remainingCount = comments.length - visibleCount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const commentText = draft.trim();
    const cleanNick = nickname.trim();

    if (!cleanNick || !commentText) {
      setError('Enter your nickname and comment.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/community/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          nickname: cleanNick,
          comment: commentText,
          website: honeypot,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Could not post comment.');
      } else if (data.comment) {
        onCommentAdded(postId, data.comment);
        setDraft('');
        setVisibleCount((prev) => prev + 1);
      }
    } catch {
      setError('Network error.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 px-4 py-3 border-t border-slate-200/80 rounded-b-xl space-y-2.5">
      {displayedComments.length > 0 && (
        <div className="space-y-2">
          {displayedComments.map((c) => (
            <div
              key={c.id}
              className="bg-white px-3 py-2  text-xs"
            >
              <span className="font-bold text-slate-900">{c.nickname}</span>
              <p className="text-slate-700 mt-0.5 leading-snug">{c.comment}</p>
            </div>
          ))}
        </div>
      )}

      {remainingCount > 0 && (
        <button
          type="button"
          onClick={() => setVisibleCount((prev) => prev + COMMENTS_PER_PAGE)}
          className="text-xs font-semibold text-teal-700 hover:text-teal-800 hover:underline pt-0.5 block"
        >
          Load more comments ({Math.min(COMMENTS_PER_PAGE, remainingCount)} of {remainingCount}{' '}
          remaining)
        </button>
      )}

      {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 pt-1">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />
        <input
          type="text"
          required
          maxLength={40}
          value={nickname}
          onChange={(e) => onNicknameChange(e.target.value)}
          placeholder="Your nickname"
          className="sm:w-36 px-3 py-1.5 text-sm bg-white rounded-lg border border-slate-300 focus:border-teal-600 outline-none"
        />
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            required
            maxLength={500}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 px-3 py-1.5 text-sm bg-white rounded-lg border border-slate-300 focus:border-teal-600 outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            aria-label="Post comment"
            className="px-3 py-1.5 bg-teal-700 text-white text-xs font-semibold rounded-lg hover:bg-teal-800 disabled:opacity-50 inline-flex items-center gap-1 shrink-0"
          >
            {submitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            Post
          </button>
        </div>
      </form>
    </div>
  );
}
