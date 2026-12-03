'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, Send, BadgeCheck, Loader2 } from 'lucide-react';
import type { CommunityPost, CommunityComment } from '@/lib/community';

const NICKNAME_STORAGE_KEY = 'ilovelucena_nickname';

export default function CommunityFeed({ initialPosts }: { initialPosts: CommunityPost[] }) {
  const [posts, setPosts] = useState<CommunityPost[]>(initialPosts);
  const [nickname, setNickname] = useState('');
  const [openComments, setOpenComments] = useState<Record<number, boolean>>({});
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [honeypot, setHoneypot] = useState('');
  const [submittingId, setSubmittingId] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<number, string>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(NICKNAME_STORAGE_KEY);
      if (saved) setNickname(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  if (posts.length === 0) return null;

  const handleNicknameChange = (val: string) => {
    setNickname(val);
    try {
      localStorage.setItem(NICKNAME_STORAGE_KEY, val);
    } catch {
      // ignore
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent, postId: number) => {
    e.preventDefault();
    const commentText = (drafts[postId] || '').trim();
    const cleanNick = nickname.trim();

    if (!cleanNick || !commentText) {
      setErrors((prev) => ({ ...prev, [postId]: 'Enter your nickname and comment.' }));
      return;
    }

    setSubmittingId(postId);
    setErrors((prev) => ({ ...prev, [postId]: '' }));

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
        setErrors((prev) => ({ ...prev, [postId]: data.error || 'Could not post comment.' }));
      } else if (data.comment) {
        const newComment: CommunityComment = data.comment;
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p
          )
        );
        setDrafts((prev) => ({ ...prev, [postId]: '' }));
        setOpenComments((prev) => ({ ...prev, [postId]: true }));
      }
    } catch {
      setErrors((prev) => ({ ...prev, [postId]: 'Network error.' }));
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="space-y-3 mb-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Community Updates</h2>
        <span className="text-xs text-teal-700 font-medium">I Love Lucena</span>
      </div>

      <div className="space-y-3">
        {posts.map((post) => {
          const isExpanded = openComments[post.id] ?? post.comments.length <= 2;

          return (
            <article
              key={post.id}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden"
            >
              <div className="p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 font-bold text-teal-700">
                    I Love Lucena {post.author_role}
                    <BadgeCheck className="w-3.5 h-3.5 text-teal-600" />
                  </span>
                  <time dateTime={post.created_at}>
                    {new Date(post.created_at).toLocaleDateString('en-PH', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </time>
                </div>

                {post.content && (
                  <p className="text-sm text-slate-900 leading-relaxed whitespace-pre-line">
                    {post.content}
                  </p>
                )}

                {post.image_data && (
                  <img
                    src={post.image_data}
                    alt="Community post attachment"
                    loading="lazy"
                    className="w-full max-h-96 object-cover rounded-lg border border-slate-100"
                  />
                )}

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenComments((prev) => ({ ...prev, [post.id]: !isExpanded }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-700"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    {post.comments.length}{' '}
                    {post.comments.length === 1 ? 'Comment' : 'Comments'}
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 px-4 py-3 border-t border-slate-200/80 space-y-2.5">
                {isExpanded && post.comments.length > 0 && (
                  <div className="space-y-2">
                    {post.comments.map((c) => (
                      <div
                        key={c.id}
                        className="bg-white px-3 py-2 rounded-lg border border-slate-200/80 text-xs"
                      >
                        <span className="font-bold text-slate-900">{c.nickname}</span>
                        <p className="text-slate-700 mt-0.5 leading-snug">{c.comment}</p>
                      </div>
                    ))}
                  </div>
                )}

                {errors[post.id] && (
                  <p className="text-xs text-rose-600 font-medium">{errors[post.id]}</p>
                )}

                <form
                  onSubmit={(e) => handleCommentSubmit(e, post.id)}
                  className="flex flex-col sm:flex-row gap-2"
                >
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
                    onChange={(e) => handleNicknameChange(e.target.value)}
                    placeholder="Your nickname"
                    className="sm:w-36 px-3 py-1.5 text-base bg-white rounded-lg border border-slate-300 focus:border-teal-600 outline-none"
                  />
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      required
                      maxLength={500}
                      value={drafts[post.id] || ''}
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                      }
                      placeholder="Write a comment..."
                      className="flex-1 px-3 py-1.5 text-base bg-white rounded-lg border border-slate-300 focus:border-teal-600 outline-none"
                    />
                    <button
                      type="submit"
                      disabled={submittingId === post.id}
                      aria-label="Post comment"
                      className="px-3 py-1.5 bg-teal-700 text-white text-xs font-semibold rounded-lg hover:bg-teal-800 disabled:opacity-50 inline-flex items-center gap-1 shrink-0"
                    >
                      {submittingId === post.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      Post
                    </button>
                  </div>
                </form>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
