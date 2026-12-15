# ппфея.рф без VPN (Cloudflare Pages)

## Актуально 2026-12-15

Рабочий URL сайта и Mini App: **https://www.ппфея.рф** (punycode `https://www.xn--e1atau0d.xn--p1ai/`).

| Type | Name | Content | SSL |
|---|---|---|---|
| CNAME | `www` | `pp-fairy.pages.dev` | active (Let's Encrypt) |
| — | `@` (apex) | нет записи / не в Pages | не используем |

Apex `ппфея.рф` без `www` даёт `ERR_SSL_VERSION_OR_CIPHER_MISMATCH`: reg.ru не даёт CNAME на `@`, а A на CF IP без активного hostname в Pages → битый handshake. Mini App и бот смотрят только на **www**.

NS: `ns1.reg.ru` / `ns2.reg.ru`.

## Зеркала

| URL | Что |
|---|---|
| https://www.ппфея.рф | основной сайт |
| https://pp-fairy.pages.dev | Cloudflare Pages |
| https://pp-fairy-site.papa3313.workers.dev | Worker-прокси |
| https://pp-fairy-max-bot.papa3313.workers.dev | Max bot |

## Max Mini App

В кабинете Max Business ссылка мини-приложения должна быть:

`https://www.ппфея.рф/`

не `https://ппфея.рф/` (без www).
