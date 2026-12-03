const ALLOWED_SOCIAL_HOSTS: Record<string, string[]> = {
  facebook: ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.com'],
  instagram: ['instagram.com', 'www.instagram.com'],
};

export function sanitizeSocialUrl(
  rawUrl: string | null | undefined,
  platform: 'facebook' | 'instagram'
): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;

  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    if (!ALLOWED_SOCIAL_HOSTS[platform].includes(parsed.hostname.toLowerCase())) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}
