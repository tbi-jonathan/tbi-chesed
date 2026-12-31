/** Optional old-address redirect. TBI has no old host or custom domain yet.
 * No host is redirected unless both addresses are explicitly configured in code.
 * Sign-in, connector, discovery and scheduled-job paths always stay on the old host.
 */
export type HostMove = { oldHost: string; newOrigin: string };

const KEPT_ON_OLD_HOST = [/^\/api\/auth(\/|$)/, /^\/api\/mcp/, /^\/oauth(\/|$)/, /^\/\.well-known(\/|$)/, /^\/api\/cron(\/|$)/];

export function oldHostRedirect(host: string | null | undefined, pathname: string, search = "", move?: HostMove): string | null {
  if (!host || !move) return null;
  if (host.trim().toLowerCase().replace(/:\d+$/, "") !== move.oldHost) return null;
  if (KEPT_ON_OLD_HOST.some((re) => re.test(pathname.toLowerCase()))) return null;
  return `${move.newOrigin}${pathname}${search}`;
}
