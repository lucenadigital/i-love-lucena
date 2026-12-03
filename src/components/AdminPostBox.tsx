'use client';

import { useState, useEffect, useCallback } from 'react';
import { ImagePlus, Send, Trash2, Loader2, MessageSquare, X } from 'lucide-react';
import type { CommunityPost } from '@/lib/community';

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1080;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas unsupported'));
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Invalid image file'));
    };
    img.src = objectUrl;
  });
}

export default function AdminPostBox({ password }: { password: string }) {
  const [content, setContent] = useState('');
  const [imageData, setImageData] = useState<string | null>(null);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadPosts = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/posts', {
        headers: { 'x-admin-password': password },
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
      }
    } catch {
      // silent
    }
  }, [password]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const compressed = await compressImageToDataUrl(file);
      if (compressed.length > 580_000) {
        setError('Image is still too large after compression. Try a smaller photo.');
        return;
      }
      setImageData(compressed);
    } catch {
      setError('Could not process image.');
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageData) return;
    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/admin/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password,
        },
        body: JSON.stringify({ content, imageData }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to publish.');
      } else {
        setContent('');
        setImageData(null);
        setPosts((prev) => [data.post, ...prev]);
      }
    } catch {
      setError('Network error.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePost = async (postId: number) => {
    if (!window.confirm('Delete this post and all its comments?')) return;
    const res = await fetch(`/api/admin/posts?postId=${postId}`, {
      method: 'DELETE',
      headers: { 'x-admin-password': password },
    });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    }
  };

  const handleDeleteComment = async (postId: number, commentId: number) => {
    const res = await fetch(`/api/admin/posts?commentId=${commentId}`, {
      method: 'DELETE',
      headers: { 'x-admin-password': password },
    });
    if (res.ok) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, comments: p.comments.filter((c) => c.id !== commentId) }
            : p
        )
      );
    }
  };

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-sm text-slate-900">Publish Community Update</h2>
        <span className="text-[11px] text-slate-500">Shown above Latest News</span>
      </div>

      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

      <form onSubmit={handlePublish} className="space-y-3">
        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write an announcement, local update, or question for Lucenahins..."
          className="w-full px-3 py-2 text-base rounded-xl border border-slate-300 focus:border-teal-600 outline-none"
        />

        {imageData && (
          <div className="relative inline-block">
            <img
              src={imageData}
              alt="Preview"
              className="max-h-48 rounded-xl border border-slate-200 object-cover"
            />
            <button
              type="button"
              onClick={() => setImageData(null)}
              aria-label="Remove image"
              className="absolute top-1.5 right-1.5 p-1 bg-slate-900/80 text-white rounded-full"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer">
            <ImagePlus className="w-4 h-4 text-teal-700" />
            {imageData ? 'Change Photo' : 'Add Photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <button
            type="submit"
            disabled={submitting || (!content.trim() && !imageData)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-700 text-white text-xs font-semibold rounded-xl hover:bg-teal-800 disabled:opacity-50"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Publish Post
          </button>
        </div>
      </form>

      {posts.length > 0 && (
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <p className="text-xs font-bold text-slate-700">Recent Posts & Comments</p>
          {posts.map((post) => (
            <div key={post.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs text-slate-800 whitespace-pre-line">
                  {post.content || '(Photo post)'}
                </p>
                <button
                  type="button"
                  onClick={() => handleDeletePost(post.id)}
                  className="text-red-600 hover:bg-red-50 p-1 rounded-lg shrink-0"
                  title="Delete post"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {post.comments.length > 0 && (
                <div className="pl-3 border-l-2 border-slate-200 space-y-1.5">
                  <p className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                    <MessageSquare className="w-3 h-3" /> {post.comments.length} comments
                  </p>
                  {post.comments.map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-2 text-xs bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                      <div>
                        <span className="font-bold text-slate-800">{c.nickname}: </span>
                        <span className="text-slate-600">{c.comment}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(post.id, c.id)}
                        className="text-red-600 hover:underline text-[11px] shrink-0"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
