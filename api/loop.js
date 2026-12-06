// POST /api/loop — turns a photo of a thrown-away garment into a photo of a pool lamp.
//
// Body (JSON): { image: "data:image/jpeg;base64,…", story: "…" }
// Reply (JSON): { image: "data:image/…;base64,…" }  or  { error: "…" } with a 4xx/5xx.
//
// Cloudflare gets only the visitor's garment (shrunk to ≤512 px by the page) + PROMPT.
// OpenAI also gets one of pool's own lamps (api/lamp-ref.jpg) as a shape / style reference.
// Keys stay on the server (.env locally, see vite.config.js; project env vars on Vercel):
//   CF_ACCOUNT_ID + CF_API_TOKEN   Cloudflare Workers AI, FLUX.2 [klein] (free daily allowance)
//   OPENAI_API_KEY                 used only if the Cloudflare keys are missing (paid)
//   CF_IMAGE_MODEL / OPENAI_IMAGE_MODEL   optional model overrides
// This file is a Vercel serverless function as is (api/ folder).

import { readFile } from 'node:fs/promises';

const STYLE_REF = new URL('./lamp-ref.jpg', import.meta.url);
const MAX_BYTES = 6 * 1024 * 1024;

// Only the garment goes to FLUX.2 [klein]: given a lamp photo as well, it copies that lamp
// (fabric, buttons and all) and ignores the garment. So the lamp's shape is in words.
const PROMPT =
  'Turn the garment in image 0 into a mushroom-shaped table lamp: a wide rounded dome shade on top ' +
  'and a short thick cylindrical stem below, both made of soft sewn fabric with visible seams. ' +
  "The shade and stem are cut and sewn from this exact garment's fabric, with the same colours, " +
  'stripes and prints as in image 0, so the garment is clearly recognisable. ' +
  'Lamp switched on, warm light glowing through the fabric, plain black background filling the whole image edge to edge, no border, no frame, soft film photo.';

function dataUrlToBlob(dataUrl) {
  const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(dataUrl || '');
  if (!m) return null;
  const bytes = Buffer.from(m[2], 'base64');
  if (bytes.length > MAX_BYTES) return null;
  return new Blob([bytes], { type: m[1] });
}

// An env value as pasted: trims spaces / quotes and a leading "NAME=" (a whole .env line
// pasted into the host's value box)
const env = (name) => (process.env[name] || '').trim().replace(new RegExp(`^${name}\\s*=\\s*`), '').replace(/^["']|["']$/g, '').trim();

const styleRef = async () => new Blob([await readFile(STYLE_REF)], { type: 'image/jpeg' });

// Cloudflare Workers AI: multipart form, reply { result: { image: base64 } }
async function cloudflare(garment) {
  const model = env('CF_IMAGE_MODEL') || '@cf/black-forest-labs/flux-2-klein-4b';
  const form = new FormData();
  form.append('prompt', PROMPT);
  form.append('input_image_0', garment, 'garment.jpg');
  form.append('width', '1024');
  form.append('height', '1024');

  const r = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${env('CF_ACCOUNT_ID')}/ai/run/${model}`,
    { method: 'POST', headers: { Authorization: `Bearer ${env('CF_API_TOKEN')}` }, body: form },
  );
  const json = await r.json().catch(() => ({}));
  if (!r.ok || json.success === false) {
    // The details (they can contain the account id) go to the server log, not the visitor
    console.error('[loop] Cloudflare', r.status, JSON.stringify(json?.errors || json).slice(0, 500));
    const msg = r.status === 429
      ? 'Too many lamps today. Try again tomorrow.'
      : r.status === 401 || r.status === 403 || r.status === 404
        ? 'The lamp workshop is closed. (Check the Cloudflare keys on the server.)'
        : 'The image service had a problem. Try again.';
    return { status: 502, error: msg };
  }
  const b64 = json?.result?.image ?? json?.image;
  if (!b64) return { status: 502, error: 'No image came back. Try again.' };
  // FLUX.2 on Workers AI sends JPEG or PNG; sniff it from the first bytes
  const type = b64.startsWith('/9j/') ? 'image/jpeg' : 'image/png';
  return { image: `data:${type};base64,${b64}` };
}

// OpenAI image edit (fallback)
async function openai(garment) {
  const form = new FormData();
  form.append('model', env('OPENAI_IMAGE_MODEL') || 'gpt-image-1');
  form.append('prompt', PROMPT.replaceAll('image 0', 'the first image') +
    ' Match the second image (a pool lamp) in shape and photo style only, not its fabric.');
  form.append('image[]', garment, 'garment.jpg');
  form.append('image[]', await styleRef(), 'lamp.jpg');
  form.append('size', '1024x1024');
  form.append('quality', 'medium');
  form.append('n', '1');

  const r = await fetch('https://api.openai.com/v1/images/edits', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env('OPENAI_API_KEY')}` },
    body: form,
  });
  const json = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error('[loop] OpenAI', r.status, JSON.stringify(json?.error || json).slice(0, 500));
    return { status: 502, error: 'The image service had a problem. Try again.' };
  }
  const b64 = json?.data?.[0]?.b64_json;
  if (!b64) return { status: 502, error: 'No image came back. Try again.' };
  return { image: `data:image/png;base64,${b64}` };
}

// Plain (req, res) handler, so it runs both on Vercel and in Vite's dev server.
export default async function handler(req, res) {
  const send = (status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(body));
  };

  if (req.method !== 'POST') return send(405, { error: 'POST only' });
  const useCf = env('CF_ACCOUNT_ID') && env('CF_API_TOKEN');
  if (!useCf && !env('OPENAI_API_KEY')) {
    return send(500, { error: 'The lamp workshop is closed. (No image service key on the server.)' });
  }

  // Body: already parsed on Vercel; read it ourselves in the dev server
  let body = req.body;
  if (!body) {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { body = null; }
  }
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }

  const garment = dataUrlToBlob(body?.image);
  if (!garment) return send(400, { error: 'Send a JPEG, PNG or WebP photo under 6 MB.' });

  try {
    const out = useCf ? await cloudflare(garment) : await openai(garment);
    return out.error ? send(out.status, { error: out.error }) : send(200, { image: out.image });
  } catch {
    return send(502, { error: 'Could not reach the image service. Try again.' });
  }
}

export const config = { maxDuration: 60 };
