# Max-бот «ПП Фея» (Cloudflare Worker, 0 ₽)

Токен и секреты только в `.env` / Wrangler secrets — **не в git**.

## Быстрый старт

```bash
cd integrations/max-bot
npm run me                    # проверка токена
npx wrangler login            # один раз
npm run cf:kv                 # создать KV → вставить id в wrangler.toml
# секреты:
npx wrangler secret put MAX_BOT_TOKEN
npx wrangler secret put MAX_WEBHOOK_SECRET
npm run cf:deploy
npm run subscribe -- https://pp-fairy-max-bot.<subdomain>.workers.dev/max/webhook
```

В Max напишите боту `/start`. Лена: `/operator ppfeya-operator-2026`.

## Endpoints

- `GET /health` — статус
- `POST /max/webhook` — события Max

## Mini App

В настройках бота Max: URL = `https://ппфея.рф` (или punycode).
