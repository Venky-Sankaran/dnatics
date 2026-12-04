// Lead storage on Upstash Redis over its REST API (no dependencies).
// Add the Upstash Redis integration to the Vercel project and it sets these variables:
//   KV_REST_API_URL + KV_REST_API_TOKEN   (or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN)
const KEY = 'dnatics:brochure-leads';

function conf() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('lead store is not configured');
  return { url, token };
}

async function cmd(args) {
  const { url, token } = conf();
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(args)
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error('lead store error: ' + (j.error || r.status));
  return j.result;
}

exports.addLead = (lead) => cmd(['LPUSH', KEY, JSON.stringify(lead)]);
exports.allLeads = async () => (await cmd(['LRANGE', KEY, 0, -1])).map((s) => JSON.parse(s));
