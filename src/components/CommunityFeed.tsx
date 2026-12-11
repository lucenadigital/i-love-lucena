'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { MessageSquare, BadgeCheck, Sparkles } from 'lucide-react';
import type { CommunityPost, CommunityComment } from '@/lib/community';
import PostReactions, { REACTION_OPTIONS, type ReactionType } from './PostReactions';
import PostCommentsDrawer from './PostCommentsDrawer';

const NICKNAME_STORAGE_KEY = 'ilovelucena_nickname';
const REACTIONS_STORAGE_KEY = 'ilovelucena_reactions';
const POLL_INTERVAL_MS = 30_000;

export type ExtendedCommunityPost = CommunityPost & {
  reactions?: Partial<Record<ReactionType, number>>;
};

export default function CommunityFeed({
  initialPosts,
}: {
  initialPosts: ExtendedCommunityPost[];
}) {
  const [posts, setPosts] = useState<ExtendedCommunityPost[]>(initialPosts);
  const [pendingPosts, setPendingPosts] = useState<ExtendedCommunityPost[] | null>(null);
  const [nickname, setNickname] = useState('');
  const [openComments, setOpenComments] = useState<Record<number, boolean>>({});
  const [userReactions, setUserReactions] = useState<Record<number, ReactionType | null>>({});

  // Track the highest post ID currently loaded (or queued) so we only fetch once per new post
  const highestKnownIdRef = useRef<number>(
    initialPosts.reduce((max, p) => (p.id > max ? p.id : max), 0)
  );
  const hasOpenCommentsRef = useRef(false);

  useEffect(() => {
    hasOpenCommentsRef.current = Object.values(openComments).some(Boolean);
  }, [openComments]);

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

  const checkForNewPost = useCallback(async () => {
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
      return;
    }

    try {
      const checkRes = await fetch('/api/community?check=1');
      if (!checkRes.ok) return;

      const { latestId } = (await checkRes.json()) as { latestId?: number };
      if (!latestId || latestId <= highestKnownIdRef.current) {
        return; // Nothing new — skip fetching full posts/images
      }

      const feedRes = await fetch('/api/community');
      if (!feedRes.ok) return;

      const { posts: freshPosts } = (await feedRes.json()) as {
        posts?: ExtendedCommunityPost[];
      };
      if (!Array.isArray(freshPosts) || freshPosts.length === 0) return;

      const newMaxId = freshPosts.reduce((max, p) => (p.id > max ? p.id : max), 0);
      highestKnownIdRef.current = newMaxId;

      if (hasOpenCommentsRef.current) {
        // Don't disrupt the user while they are reading/typing in a comment drawer
        setPendingPosts(freshPosts);
      } else {
        setPosts(freshPosts);
        setPendingPosts(null);
      }
    } catch {
      // Non-blocking: ignore transient network hiccups
    }
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void checkForNewPost();
    }, POLL_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void checkForNewPost();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [checkForNewPost]);

  const handleApplyPendingPosts = () => {
    if (!pendingPosts) return;
    setPosts(pendingPosts);
    setPendingPosts(null);
  };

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

      {pendingPosts && (
        <button
          type="button"
          onClick={handleApplyPendingPosts}
          className="w-full py-2 px-3 rounded-xl bg-teal-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs hover:bg-teal-800 transition"
        >
          <Sparkles className="w-3.5 h-3.5" />
          New community update posted — Tap to view
        </button>
      )}

      <div className="space-y-3">
        {posts.map((post, index) => {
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
                    width={800}
                    height={600}
                    decoding="async"
                    loading={index === 0 ? "eager" : "lazy"}
                     fetchPriority={index === 0 ? 'high' : 'auto'}
                    className="w-full aspect-[4/3] max-h-96 object-cover rounded-lg border border-slate-100 bg-slate-100"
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
