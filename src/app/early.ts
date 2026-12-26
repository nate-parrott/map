// What the page asks for before this script is there: index.html starts it (see `early` in vite.config.ts), so that a slow line is never idle.
// Each is handed out once. A page without it (npm run dev), or one that failed, just asks now.
type Early = Record<string, Promise<Response | null> | undefined>;
const early: Early = (globalThis as { early?: Early }).early ?? {};
export async function get(url: string, signal?: AbortSignal): Promise<Response> {
  const r = await early[url];
  delete early[url];
  return r?.ok ? r : fetch(url, { signal });
}
