# ПП Фея: диагноз + стек Max без Amvera (0 ₽/мес)

Дата: 2026-12-06

## Что сломалось (факты)

| Симптом | Причина | Cloudflare ли виноват? |
|---|---|---|
| Сайт `ппфея.рф` открывается только с VPN | Хостинг = **GitHub Pages** (`185.199.x.x`, `server: GitHub.com`). Из РФ IP GitHub/Fastly часто недоступны без VPN | **Нет.** На домене сайта Cloudflare **не** включён (нет `cf-ray`, нет orange-cloud). CNAME → GitHub Pages напрямую |
| TG-бот не принимает заказы / «молчит» | Telegram в РФ заблокирован; бот на Amvera ходил в TG через CF Worker-прокси (`restless-morning-ac62…workers.dev`) — костыль под блокировку API, не под пользователей | Cloudflare Worker здесь **лечил** Amvera→Telegram, а не ломал сайт |
| Медленный телефон | Hero карусель тянула **5 PNG ≈ 2.6 МБ** + блокирующий `telegram-web-app.js` + Google Fonts | Не связано с CF |

**Вывод:** чинить «VPN» = увести сайт с «голого» GitHub Pages. Чинить заказы в РФ = **Max**, не чинить Telegram.

---

## Что уже сделано в коде (скорость)

- Hero PNG → JPG 800px/q78: **~2.6 МБ → ~0.5 МБ** (−2.1 МБ)
- Thumbs 400px для hero
- `preload` первого hero-фото
- `telegram-web-app.js` → `defer`
- Отложенный прогрев остальных слайдов (не все сразу)
- Фото Лены → JPG

Нужен **push на GitHub Pages**, чтобы это увидели клиенты.

---

## Как открыть сайт без VPN (бесплатно)

**Рекомендация №1 (быстро, 0 ₽): Cloudflare перед GitHub Pages**

1. Аккаунт Cloudflare → Add site `xn--e1atau0d.xn--p1ai` / `ппфея.рф`
2. На reg.ru сменить NS на те, что даст Cloudflare
3. DNS: apex A/AAAA или CNAME на GitHub Pages **с Proxy = ON (оранжевое облако)**
4. SSL/TLS = Full (не Flexible)
5. Проверить с телефона без VPN

Клиент ходит на edge Cloudflare (обычно доступен в РФ), CF уже сам достаёт origin с GitHub.

**Запасной вариант (ещё надёжнее для РФ):** статика на российском хостинге (Beget/Timeweb/reg.ru «файлы»), DNS A на их IP. Тот же `index.html`, без серверной логики.

---

## Стек Max без Amvera — 0 ₽/мес

```
Клиент (Max)
   │
   ├─ кнопочный бот ──webhook──► Cloudflare Worker (бесплатный)
   │                                  │
   │                                  ├─► platform-api2.max.ru  (ответы)
   │                                  └─► Google Apps Script     (заказ)
   │                                           │
   │                                           ├─ Google Sheets
   │                                           └─ сообщение Лене (Max / почта)
   │
   └─ Mini App = тот же сайт ппфея.рф (HTTPS) + MAX Bridge JS
```

| Часть | Чем | Стоимость |
|---|---|---|
| Сайт + Mini App | GitHub Pages **за Cloudflare** (или Beget) | 0 ₽ |
| Бот Max (webhook) | **Cloudflare Worker** (тот же аккаунт, что и для сайта) | 0 ₽ (free tier хватит с запасом) |
| Заказы / таблица | Уже есть **Google Apps Script** + Sheets | 0 ₽ |
| Amvera | **Не нужна** | 0 ₽ |
| Bothost / VPS | Не нужны на старте | 0 ₽ |

Почему Worker, а не Amvera: Max API (`platform-api*.max.ru`) — российский, с CF вызывается нормально. Проблема ConnectTimeout была только у **Telegram** с Москвы. Для Max Amvera не даёт преимущества, только расход.

Альтернатива, если не хочется CF-код бота: **Bothost «Старт» 0 ₽** (1 бот, 256 МБ) — тоже ок.

---

## Что нужно от тебя / от Лены

1. Доступ в **MAX для бизнеса** (группа/кабинет, о котором ты писала) — токен бота после модерации
2. Подтверждение: сайт оставляем на GH + Cloudflare **или** переносим файлы на Beget/reg.ru
3. После токена — я пишу Worker под сценарии из `concept-v2.md` и `client-faq.md`, цепляю текущий GAS webhook заказов
4. В настройках бота Max: URL Mini App = `https://ппфея.рф` (или punycode)

---

## Порядок работ (оптимальный)

1. **Сейчас:** задеплоить ускоренный сайт (JPG hero) на Pages  
2. **Сегодня–завтра:** Cloudflare на домен → проверка без VPN с РФ-телефона  
3. **Параллельно:** бот в Max Business → токен  
4. **Далее:** Worker + webhook + Mini App + отключение упора на TG/Amvera  

Ежемесячные платежи Amvera можно прекратить после запуска Max.
