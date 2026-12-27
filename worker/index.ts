import type { SatelliteData } from '../src/app/sky/satellite';
import { fetchSatellites } from './celestrak';

const KEY = 'satellites';

// Only /api/* reaches the Worker; Cloudflare serves the Angular app as static files.
export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/satellites') return problem(404, 'Not found');
    if (request.method !== 'GET') return problem(405, 'Method not allowed');

    const data = await env.DATA.get(KEY);
    if (!data) return problem(503, 'No satellite data yet');
    return new Response(data, {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=1800' },
    });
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

function problem(status: number, error: string): Response {
  return Response.json({ error }, { status });
}
