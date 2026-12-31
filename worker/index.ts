import type { SatelliteData } from '../src/app/sky/satellite';
import { fetchAsteroids, fetchClosest } from './asteroids';
import { fetchComets } from './comets';
import { fetchSatellites } from './celestrak';

const KEY = 'satellites';
/** Four scheduled downloads. After that something is wrong, although the data still works. */
const OLD = 24 * 3_600_000;

// Only /api/* reaches the Worker; Cloudflare serves the Angular app as static files.
export default {
  async fetch(request, env) {
    if (request.method === 'GET') return answer(request, env);
    // Monitors often ask with HEAD: the same answer without its content.
    if (request.method === 'HEAD') return new Response(null, await answer(request, env));
    return problem(405, 'Method not allowed');
  },

  // When the download fails, the error is logged and the previous data stays.
  async scheduled(_controller, env) {
    const data: SatelliteData = {
      updated: new Date().toISOString(),
      satellites: await fetchSatellites(),
    };
    await env.DATA.put(KEY, JSON.stringify(data));
  },
} satisfies ExportedHandler<Env>;

async function answer(request: Request, env: Env): Promise<Response> {
  switch (new URL(request.url).pathname) {
    case '/api/satellites':
      return satellites(env);
    case '/api/asteroids':
      return fromJpl(fetchClosest);
    case '/api/asteroids/all':
      return fromJpl(fetchAsteroids);
    case '/api/comets':
      return fromJpl(fetchComets);
    case '/api/health':
      return health(env);
    default:
      return problem(404, 'Not found');
  }
}

async function satellites(env: Env): Promise<Response> {
  // Kept close to the visitor for as long as browsers keep it: the data changes every 6 hours.
  const data = await env.DATA.get(KEY, { cacheTtl: 1800 });
  if (!data) return problem(503, 'No satellite data yet');
  return new Response(data, {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=1800' },
  });
}

async function fromJpl(download: () => Promise<unknown>): Promise<Response> {
  try {
    return Response.json(await download(), {
      headers: { 'Cache-Control': 'public, max-age=21600' },
    });
  } catch (error) {
    console.error(error);
    return problem(502, 'No answer from NASA JPL');
  }
}

/** For monitoring: also notices when the scheduled download has stopped working. */
async function health(env: Env): Promise<Response> {
  const data = await env.DATA.get<SatelliteData>(KEY, 'json');
  const age = data ? Date.now() - Date.parse(data.updated) : Infinity;
  const ok = age < OLD;
  return Response.json(
    { ok, updated: data?.updated ?? null },
    { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  );
}

function problem(status: number, error: string): Response {
  return Response.json({ error }, { status });
}
