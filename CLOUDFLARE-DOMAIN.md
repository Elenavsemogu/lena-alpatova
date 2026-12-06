# ппфея.рф без VPN (Cloudflare)

Wrangler-токен **не умеет** создавать зоны DNS — домен подключаем руками в кабинете (2 минуты). После этого сайт открывается из РФ без VPN.

## Сейчас уже есть зеркала (работают без VPN)

| URL | Что это |
|---|---|
| `https://pp-fairy-site.papa3313.workers.dev` | прокси сайта через CF Worker |
| `https://pp-fairy.pages.dev` | Cloudflare Pages (если задеплоен) |

## Подключить домен ппфея.рф

### 1. Cloudflare → Add a site
1. Открой [dash.cloudflare.com](https://dash.cloudflare.com) (аккаунт Papa3313 / proton)
2. **Add a site** → введи `ппфея.рф` или `xn--e1atau0d.xn--p1ai`
3. План **Free**
4. Cloudflare покажет **2 nameserver** вида `*.ns.cloudflare.com` — скопируй

### 2. reg.ru → NS
1. Домен `ппфея.рф` → DNS / делегирование
2. Вместо NS reg.ru поставь **оба** NS от Cloudflare
3. Сохрани (пропагация 15 мин – 24 ч, часто быстрее)

### 3. DNS-записи в Cloudflare (Proxy = ON, оранжевое облако)

| Type | Name | Content | Proxy |
|---|---|---|---|
| A | `@` | `185.199.108.153` | ON |
| A | `@` | `185.199.109.153` | ON |
| A | `@` | `185.199.110.153` | ON |
| A | `@` | `185.199.111.153` | ON |
| CNAME | `www` | `elenavsemogu.github.io` | ON |

SSL/TLS → **Full** (не Flexible)  
Always Use HTTPS → ON

### 4. Проверка
С телефона **без VPN**: `https://ппфея.рф`  
Должен быть заголовок `cf-ray` (сайт идёт через Cloudflare).

Когда зона появится — напиши «зона готова», донастрою DNS/SSL через API, если дашь API-токен с правом Zone.
