import { categories, checkReport } from '../moderation.mjs';

const origin = 'https://fearoftheflesh.github.io';
const hour = 3600000;
const cors = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
  Vary: 'Origin',
};
function reply(status, data) {
  return Response.json(data, { status, headers: cors });
}

// A single address has one durable counter shared by all edge locations.
export class FeedbackLimit {
  constructor(ctx) {
    this.storage = ctx.storage;
  }
  async fetch(request) {
    const { flagged } = await request.json();
    const now = Date.now();
    const result = await this.storage.transaction(async (tx) => {
      let record = await tx.get('counter');
      if (record?.banUntil > now) return 'banned';
      if (!record || record.until <= now) record = { until: now + hour, attempts: 0, strikes: 0 };
      record.attempts++;
      if (flagged) record.strikes++;
      if (record.strikes >= 3 || record.attempts >= 12) record.banUntil = now + 24 * hour;
      await tx.put('counter', record);
      await tx.setAlarm(record.banUntil || record.until);
      if (record.banUntil) return 'banned';
      if (record.attempts > 5) return 'rate';
      return flagged ? 'language' : null;
    });
    return Response.json({ error: result });
  }
  async alarm() {
    await this.storage.transaction(async (tx) => {
      const record = await tx.get('counter');
      if (record && (record.banUntil || record.until) <= Date.now()) await tx.delete('counter');
    });
  }
}

async function readReport(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let bytes = 0,
    text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.length;
    if (bytes > 8192) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  try {
    return JSON.parse(text + decoder.decode());
  } catch {
    return null;
  }
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/feedback') return reply(404, { error: 'missing' });
    if (request.headers.get('Origin') !== origin) return reply(403, { error: 'origin' });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return reply(405, { error: 'method' });
    if (!env.DISCORD_WEBHOOK_URL) return reply(503, { error: 'unavailable' });
    const ip = request.headers.get('CF-Connecting-IP');
    if (!ip) return reply(503, { error: 'unavailable' });
    const report =
      request.headers.get('Content-Type')?.split(';')[0].trim() === 'application/json'
        ? await readReport(request)
        : null;
    const problem = checkReport(report?.category, report?.message);
    const limit = env.LIMITS.get(env.LIMITS.idFromName(ip));
    const decision = await limit.fetch('https://limit/check', {
      method: 'POST',
      body: JSON.stringify({ flagged: problem === 'language' }),
    });
    const { error } = await decision.json();
    if (error === 'banned' || error === 'rate') return reply(429, { error });
    if (problem || error) return reply(400, { error: problem || error });
    const hook = new URL(env.DISCORD_WEBHOOK_URL);
    hook.searchParams.set('wait', 'true');
    try {
      const posted = await fetch(hook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          allowed_mentions: { parse: [] },
          embeds: [
            {
              title: categories[report.category],
              description: report.message.trim(),
            },
          ],
        }),
      });
      return posted.ok ? reply(200, { sent: true }) : reply(503, { error: 'delivery' });
    } catch {
      return reply(503, { error: 'delivery' });
    }
  },
};
