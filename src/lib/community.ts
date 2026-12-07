import { neon } from '@neondatabase/serverless';
import { unstable_cache } from 'next/cache';
import { getEnvVar } from '@/lib/env';

export interface CommunityComment {
  id: number;
  post_id: number;
  nickname: string;
  comment: string;
  created_at: string;
}

export interface CommunityPost {
  id: number;
  author_role: string;
  content: string;
  image_data: string | null;
  created_at: string;
  comments: CommunityComment[];
}

export function sanitizePostImage(dataUrl?: string | null): string | null {
  if (!dataUrl) return null;
  const trimmed = dataUrl.trim();
  // Allow only strict base64 image data URIs (max ~450KB)
  if (
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed) &&
    trimmed.length <= 600_000
  ) {
    return trimmed;
  }
  return null;
}

export const getCommunityPosts = unstable_cache(
  async (): Promise<CommunityPost[]> => {
    if (!getEnvVar('DATABASE_URL')) return [];
    try {
      const sql = neon(getEnvVar('DATABASE_URL')!);
      const posts = await sql`
        SELECT
          id,
          author_role,
          content,
          (image_data IS NOT NULL AND image_data LIKE 'data:image/%') AS has_image,
          created_at
        FROM community_posts
        ORDER BY created_at DESC
        LIMIT 3
      `;

      if (posts.length === 0) return [];

      const postIds = posts.map((p) => p.id);
      const comments = await sql`
        SELECT id, post_id, nickname, comment, created_at
        FROM community_comments
        WHERE post_id = ANY(${postIds})
        ORDER BY created_at ASC
      `;

      return posts.map((post) => ({
        id: post.id,
        author_role: post.author_role,
        content: post.content,
        image_data: post.has_image ? `/api/community/image/${post.id}` : null,
        created_at: new Date(post.created_at).toISOString(),
        comments: comments
          .filter((c) => c.post_id === post.id)
          .map((c) => ({
            id: c.id,
            post_id: c.post_id,
            nickname: c.nickname,
            comment: c.comment,
            created_at: new Date(c.created_at).toISOString(),
          })),
      }));
    } catch (error) {
      console.error('Failed to load community posts:', error);
      return [];
    }
  },
  ['community-posts-feed'],
  { tags: ['community-posts'], revalidate: 300 }
);
