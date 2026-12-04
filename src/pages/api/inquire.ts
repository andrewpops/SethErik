// POST /api/inquire: validates the inquiry and sends it through Resend (docs/DESIGN.md § UX Audit #1,
// #12). To Seth's inbox with Reply-To set to the visitor, plus an acknowledgement carrying their answers.
// Runs on Vercel; every other route is static.
import type { APIRoute } from 'astro';
import { RESEND_API_KEY, INQUIRY_TO, INQUIRY_FROM } from 'astro:env/server';
import { MAX_LEN, isType, summary, validate, typeLabel, type Values } from '../../lib/inquiry';
import { tagline } from '../../data/site';

export const prerender = false;

const MAX_BODY = 64 * 1024;
const ACK = 'Thanks for getting in touch. I’ve got your inquiry and I’ll review it before we talk availability and a quote.';

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
/** One line, no control characters: safe for a subject or a header value. */
const oneLine = (s: string) => s.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, 120);

function table(rows: [string, string][]) {
  return `<table cellpadding="6" style="border-collapse:collapse;font-family:Georgia,serif;font-size:16px;color:#102A23">${rows
    .map(([k, v]) => `<tr><th align="left" valign="top" style="font-family:Arial,sans-serif;font-size:14px;border-bottom:1px solid #D1CBBE">${escapeHtml(k)}</th><td style="border-bottom:1px solid #D1CBBE">${escapeHtml(v).replace(/\n/g, '<br>')}</td></tr>`)
    .join('')}</table>`;
}
const lines = (rows: [string, string][]) => rows.map(([k, v]) => `${k}: ${v}`).join('\n');

async function send(message: Record<string, unknown>) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(message),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}`);
}

export const POST: APIRoute = async ({ request, redirect }) => {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  const reply = (status: number, body: Record<string, unknown>) =>
    wantsJson
      ? new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
      : redirect(body.ok ? (body.copy ? '/inquire/thanks/' : '/inquire/thanks/?copy=no') : status === 400 ? '/inquire/#check' : '/inquire/#not-sent', 303);

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY) return reply(413, { ok: false });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply(400, { ok: false });
  }

  const v: Values = {};
  for (const [key, value] of form) {
    if (typeof value === 'string' && key.length < 40) v[key] = value.slice(0, MAX_LEN);
  }

  // Honeypot: a filled "website" field is a bot. Answer as if it worked, send nothing.
  if (v.website) return reply(200, { ok: true, copy: true });

  const type = isType(v.type) ? v.type : 'speaking';
  const found = validate(v);
  if (Object.keys(found).length) return reply(400, { ok: false, errors: found });

  const rows = summary(type, v);
  const name = oneLine(v.name);
  const visitor = v.email.trim();
  const to = INQUIRY_TO || 'hello@setherik.com';

  if (!RESEND_API_KEY || !INQUIRY_FROM) {
    // Local development without keys: show the inquiry in the terminal and let the form succeed.
    if (import.meta.env.DEV) {
      console.info('[inquire] (dev, not sent)\n' + lines(rows));
      return reply(200, { ok: true, copy: false });
    }
    console.error('[inquire] RESEND_API_KEY or INQUIRY_FROM is not set');
    return reply(503, { ok: false });
  }

  try {
    await send({
      from: INQUIRY_FROM,
      to: [to],
      reply_to: visitor,
      subject: `${typeLabel[type]} inquiry: ${oneLine(v.organisation)}`,
      text: `${lines(rows)}\n\nReply to this email to answer ${name}.`,
      html: `${table(rows)}<p style="font-family:Arial,sans-serif;font-size:14px">Reply to this email to answer ${escapeHtml(name)}.</p>`,
    });
  } catch (error) {
    console.error('[inquire] send failed', error);
    return reply(502, { ok: false });
  }

  // The acknowledgement is a courtesy: the inquiry has already reached Seth, so a failure here is logged.
  // The thanks page only promises a copy when one was sent.
  let copy = true;
  try {
    await send({
      from: INQUIRY_FROM,
      to: [visitor],
      reply_to: to,
      subject: 'I’ve got your inquiry',
      text: `Hi ${name},\n\n${ACK}\n\nI read every inquiry myself and reply with questions and a quote.\n\nHere’s what you sent:\n\n${lines(rows)}\n\nSee you in the room.\nSeth Erik\n${tagline}`,
      html: `<div style="font-family:Georgia,serif;font-size:17px;line-height:1.6;color:#102A23"><p>Hi ${escapeHtml(name)},</p><p>${ACK}</p><p>I read every inquiry myself and reply with questions and a quote.</p><p>Here’s what you sent:</p>${table(rows)}<p>See you in the room.<br>Seth Erik<br><em>${tagline}</em></p></div>`,
    });
  } catch (error) {
    console.error('[inquire] acknowledgement failed', error);
    copy = false;
  }

  return reply(200, { ok: true, copy });
};
