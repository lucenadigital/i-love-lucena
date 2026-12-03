import { getCloudflareContext } from '@opennextjs/cloudflare';

export function getEnvVar(key: string): string | undefined {
  try {
    const { env } = getCloudflareContext();
    const cfEnv = env as Record<string, string | undefined>;
    if (cfEnv?.[key]) return cfEnv[key];
  } catch {
    // Fallback for local next dev
  }
  return process.env[key];
}
