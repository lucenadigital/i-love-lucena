'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, BadgeCheck } from 'lucide-react';
import type { CommunityPost, CommunityComment } from '@/lib/community';
import PostReactions, { REACTION_OPTIONS, type ReactionType } from './PostReactions';
import PostCommentsDrawer from './PostCommentsDrawer';

const NICKNAME_STORAGE_KEY = 'ilovelucena_nickname';
const REACTIONS_STORAGE_KEY = 'ilovelucena_reactions';

export type ExtendedCommunityPost = CommunityPost & {
  reactions?: Partial<Record<ReactionType, number>>;
};

export default function CommunityFeed({
  initialPosts,
}: {
  initialPosts: ExtendedCommunityPost[];
}) {
  const [posts, setPosts] = useState<ExtendedCommunityPost[]>(initialPosts);
  const [nickname, setNickname] = useState('');
  const [openComments, setOpenComments] = useState<Record<number, boolean>>({});
  const [userReactions, setUserReactions] = useState<Record<number, ReactionType | null>>({});

  useEffect(() => {
    try {
      const savedNick = localStorage.getItem(NICKNAME_STORAGE_KEY);
      if (savedNick) setNickname(savedNick);

      const savedReacts = localStorage.getItem(REACTIONS_STORAGE_KEY);
      if (savedReacts) setUserReactions(JSON.parse(savedReacts));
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

  const handleCommentAdded = (postId: number, newComment: CommunityComment) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p))
    );
  };

  const handleSelectReaction = async (postId: number, type: ReactionType) => {
    const previousReaction = userReactions[postId] || null;
    const isRemoving = previousReaction === type;
    const nextReaction = isRemoving ? null : type;

    const updatedUserReactions = { ...userReactions, [postId]: nextReaction };
    setUserReactions(updatedUserReactions);

    try {
      localStorage.setItem(REACTIONS_STORAGE_KEY, JSON.stringify(updatedUserReactions));
    } catch {
      // ignore
    }

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const counts = { ...(p.reactions || {}) };
        if (previousReaction && counts[previousReaction]) {
          counts[previousReaction] = Math.max(0, (counts[previousReaction] || 1) - 1);
        }
        if (!isRemoving) {
          counts[type] = (counts[type] || 0) + 1;
        }
        return { ...p, reactions: counts };
      })
    );

    try {
      await fetch('/api/community/reactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          reaction: nextReaction,
          previousReaction,
        }),
      });
    } catch {
      // ignore network error
    }
  };

  return (
    <div className="space-y-3 mb-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Community Updates</h2>
        <span className="text-xs text-teal-700 font-medium">Do you remember this?</span>
      </div>

      <div className="space-y-3">
        {posts.map((post) => {
          const isCommentsOpen = !!openComments[post.id];
          const reactionCounts = post.reactions || {};
          const totalReactions = Object.values(reactionCounts).reduce(
            (sum, count) => sum + (count || 0),
            0
          );

          const commentBtnClass =
            'inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ' +
            (isCommentsOpen ? 'text-teal-700' : 'text-slate-600 hover:text-teal-700');

          return (
            <article
              key={post.id}
              className="bg-white rounded-xl border border-slate-200 overflow-visible"
            >
              <div className="p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 font-bold text-teal-700">
                    {post.author_role}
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

                {totalReactions > 0 && (
                  <div className="flex items-center gap-1.5 pt-1 text-xs text-slate-500">
                    <div className="flex -space-x-1">
                      {REACTION_OPTIONS.filter((r) => (reactionCounts[r.type] || 0) > 0).map(
                        (r) => (
                          <span key={r.type} className="text-sm">
                            {r.emoji}
                          </span>
                        )
                      )}
                    </div>
                    <span>{totalReactions}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 flex items-center gap-5">
                  <PostReactions
                    postId={post.id}
                    activeReaction={userReactions[post.id] || null}
                    onSelectReaction={handleSelectReaction}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setOpenComments((prev) => ({ ...prev, [post.id]: !isCommentsOpen }))
                    }
                    className={commentBtnClass}
                  >
                    <MessageSquare className="w-3.5 h-3.5 stroke-[1.75]" />
                    <span>
                      {post.comments.length}{' '}
                      {post.comments.length === 1 ? 'Comment' : 'Comments'}
                    </span>
                  </button>
                </div>
              </div>

              {isCommentsOpen && (
                <PostCommentsDrawer
                  postId={post.id}
                  comments={post.comments}
                  nickname={nickname}
                  onNicknameChange={handleNicknameChange}
                  onCommentAdded={handleCommentAdded}
                />
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
