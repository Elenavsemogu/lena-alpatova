import { loadEnv, fail } from './_env.js';

loadEnv();
const token = process.env.MAX_BOT_TOKEN;
const apiBase = process.env.MAX_API_BASE || 'https://platform-api2.max.ru';
const secret = process.env.MAX_WEBHOOK_SECRET || '';
const publicBase = (process.env.PUBLIC_BASE_URL || '').replace(/\/$/, '');
const webhookUrl =
  process.argv[2] || (publicBase ? `${publicBase}/max/webhook` : '');

if (!token) fail('MAX_BOT_TOKEN empty');
if (!webhookUrl) fail('Usage: npm run subscribe -- https://xxx.workers.dev/max/webhook');

const res = await fetch(new URL('/subscriptions', apiBase), {
  method: 'POST',
  headers: {
    Authorization: token,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    url: webhookUrl,
    update_types: ['message_created', 'bot_started', 'message_callback'],
    secret: secret || undefined,
  }),
});

const body = await res.text();
if (!res.ok) fail(`MAX API ${res.status}: ${body}`);
console.log('Webhook subscribed:', webhookUrl);
if (body) console.log(body);
