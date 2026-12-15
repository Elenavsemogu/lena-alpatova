# ппфея.рф — домены и SSL

## Актуально 2026-12-15

| URL | Где | SSL |
|---|---|---|
| **https://www.ппфея.рф** | Cloudflare Pages `pp-fairy` | active (Let's Encrypt) |
| **https://ппфея.рф** (apex) | GitHub Pages | approved (до 2027-01-24) |
| https://pp-fairy.pages.dev | Cloudflare Pages | ok |
| https://pp-fairy-site.papa3313.workers.dev | Worker-прокси | ok |

## DNS (reg.ru, NS `ns1.reg.ru` / `ns2.reg.ru`)

| Type | Name | Content |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `pp-fairy.pages.dev` |

Почему так: reg.ru не даёт нормальный CNAME на `@` (ставит `NOT_DELEGATED`). Apex на A→Cloudflare без активного Pages-hostname ломает SSL. Поэтому apex обслуживает **GitHub Pages** (сертификат уже был), `www` — **Cloudflare Pages**.

Mini App / бот: **https://www.ппфея.рф/**

## Max Mini App

В кабинете Max Business:

`https://www.ппфея.рф/`

не apex без www (хотя apex тоже должен открываться после пропагации DNS).
