// The Worker behind Pocket Arcade on Cloudflare. It answers the player records, feedback and the
// analytics page; every other request is a file from the site, served from static assets.
import { purgeActivity } from './reborn-activity.js';
import { purgeProgress } from './progress.js';
import { reborn } from './reborn.js';
import { savePlayer, savePlay, saveFeedback } from './api.js';
import { analytics } from './analytics.js';

const only = method => new Response(null, { status: 405, headers: { allow: method, 'cache-control': 'no-store' } });

export default {
  async scheduled(_event, env) {
    await purgeActivity(env.DB);
    await purgeProgress(env.DB);
  },
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    try {
      if (pathname.startsWith('/api/reborn/')) return await reborn(request, env);
      if (pathname === '/api/player') return request.method === 'POST' ? await savePlayer(request, env) : only('POST');
      if (pathname === '/api/play') return request.method === 'POST' ? await savePlay(request, env) : only('POST');
      if (pathname === '/api/feedback') return request.method === 'POST' ? await saveFeedback(request, env) : only('POST');
      if (pathname === '/analytics' || pathname === '/analytics/') return request.method === 'GET' ? await analytics(request, env) : only('GET');
    } catch (error) {
      console.error(error);
      return new Response('Something went wrong on the server.', { status: 500, headers: { 'cache-control': 'no-store' } });
    }
    return env.ASSETS.fetch(request);
  },
};
