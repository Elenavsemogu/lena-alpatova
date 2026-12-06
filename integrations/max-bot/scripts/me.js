import { loadEnv, fail } from './_env.js';

loadEnv();
const token = process.env.MAX_BOT_TOKEN;
const apiBase = process.env.MAX_API_BASE || 'https://platform-api2.max.ru';
if (!token) fail('MAX_BOT_TOKEN empty');

const res = await fetch(new URL('/me', apiBase), {
  headers: { Authorization: token },
});
const body = await res.text();
if (!res.ok) fail(`MAX API ${res.status}: ${body}`);
console.log(body);
