## 2026-12-15
- Hero: JPG пересобраны на фоне `#FBFBF8` (белые квадраты из cutout→JPG убраны). Рационы: фото `raciony.jpg`. Бенто: от 2200 ₽.
- Меню по переписке с Леной: эклеры 75–80 г, торты Красный бархат/Сникерс/Наполеон от 2 кг × 2600, трайфлы 130 г/350 от 4 шт, блины 400 г/800, бенто макси 900 г, рационы 1300/1500/1900. Фото Наполеона.
- Apex `ппфея.рф`: A `@` → GitHub Pages (185.199.108–111.153), SSL GitHub approved. `www` → CF Pages. Pending CF apex убран.
- Max bot: `MINI_APP_URL=https://www.xn--e1atau0d.xn--p1ai/`, operatorConfigured=true.

## 2026-12-06
- reg.ru (medikisite): DNS ппфея.рф → CF Pages (`www`→pp-fairy.pages.dev, apex A 172.66.*). GH A сняты.
- Сайт без VPN: https://pp-fairy.pages.dev + https://pp-fairy-site.papa3313.workers.dev
- Диагностика: сайт на GH Pages без CF на домене → из РФ нужен VPN; CF Worker только под TG API с Amvera.
- Скорость: hero PNG→JPG (~2.6МБ→0.5МБ), preload, defer TG script — push `a57ed7b`, Pages live.
- Max Worker LIVE: https://pp-fairy-max-bot.papa3313.workers.dev + webhook subscribed.
- Max: токен проверен (`ПП Фея…` / `id645485103174_1_bot`), код Worker в `integrations/max-bot` (`dea2c1d`), `.env` локально. Деплой ждёт wrangler login.
- План: `max-zero-cost-stack.md`.

## 2026-07-22
- Безопасность: убран hardcoded BOT_TOKEN из GAS; WEBHOOK_SECRET + rate limit; CF PROXY_SECRET; чеклист `integrations/SECURITY.md`.
- Amvera↔Telegram `ConnectTimeout`: CF proxy `restless-morning-ac62.papa3313.workers.dev`, ретраи в `app.py`.
- В логах httpx убран INFO (токен не светится).

## 2026-06-02

## 2026-06-02
- Добавлена модальная карточка блюда (большое фото + инфо + варианты + «в корзину»).
- В корзине и умном расчёте добавлены видимые кнопки «назад» и «закрыть», улучшены отступы на мобиле (safe-area).
- В корзине добавлена заметная зелёная кнопка «Умный расчёт по дням» со звездой и вращающейся подписью по кругу.
- Обновлён документ `Структура бота «ПП Фея».md`: заявки с сайта → бот → автоответ клиенту + пересылка Лене, добавлена анкета ограничений, отмечено что интеграция Google Sheets ещё не подключена в коде.
- Добавлены файлы интеграции Apps Script (`integrations/apps-script/`) и checkout-модалка на сайте для отправки заказа в Web App.
- Подключён `ORDER_WEBHOOK_URL` в `index.html` на Web App деплой Apps Script (заказы теперь уходят в Google Sheets даже без `LENA_CHAT_ID`).

