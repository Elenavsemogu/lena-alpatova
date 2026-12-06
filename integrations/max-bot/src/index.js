/**
 * ПП Фея — Max бот на Cloudflare Worker (0 ₽).
 * Webhook: POST /max/webhook
 * Секреты: MAX_BOT_TOKEN, MAX_WEBHOOK_SECRET
 * KV: BOT_STATE (operatorUserId, dialog:*)
 */
const MAX_API_BASE = 'https://platform-api2.max.ru';

const FAQ = {
  ingredients:
    'Только натуральные ингредиенты:\n\n🌾 Мука: бурого риса, полбяная, овсяная, цельнозерновая\n🍯 Вместо сахара: эритритол (ГИ = 0)\n🍫 Шоколад без сахара\n🍞 Хлеб на закваске\n\nБез добавок и усилителей вкуса.',
  pay:
    '💳 Оплата:\n\n• Предоплата 1 000–2 000 ₽ при оформлении\n• Перевод на карту (реквизиты пришлём после заказа)\n• Остаток — при получении',
  delivery:
    '🚚 Доставка по Барнаулу: 300–500 ₽, время по договорённости.\n\n📍 Самовывоз: Павловский тракт 229',
  today:
    '⏰ Часто можем приготовить и привезти уже сегодня — зависит от загрузки. Чем раньше закажете, тем больше вариантов!',
  diabetes: '✅ Да! Эритритол (ГИ = 0) вместо сахара, мука с низким ГИ.',
  allergy:
    '✅ Делаем без молока (веган) и без глютена — уточните при заказе в комментарии.',
};

export default {
  async fetch(request, env, ctx) {
    try {
      return await route(request, env, ctx);
    } catch (error) {
      console.error(error);
      return json({ ok: false, error: 'internal_error' }, 500);
    }
  },
};

async function route(request, env, ctx) {
  const url = new URL(request.url);

  if (request.method === 'OPTIONS') {
    return withCors(request, new Response(null, { status: 204 }), env);
  }

  if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) {
    const operatorUserId = await getOperatorUserId(env);
    return json({
      ok: true,
      service: 'pp-fairy-max-bot',
      maxTokenConfigured: Boolean(env.MAX_BOT_TOKEN),
      operatorConfigured: Boolean(operatorUserId),
      miniApp: env.MINI_APP_URL || '',
    });
  }

  if (request.method === 'POST' && url.pathname === '/max/webhook') {
    if (env.MAX_WEBHOOK_SECRET) {
      const incoming = (request.headers.get('x-max-bot-api-secret') || '').trim();
      if (incoming !== String(env.MAX_WEBHOOK_SECRET).trim()) {
        return json({ ok: false, error: 'bad_webhook_secret' }, 401);
      }
    }
    const update = await readJson(request);
    ctx.waitUntil(handleUpdate(update, env));
    return json({ ok: true });
  }

  return json({ ok: false, error: 'not_found' }, 404);
}

async function handleUpdate(update, env) {
  const type = update.update_type || update.type || '';

  if (type === 'bot_started' || type === 'bot_added') {
    const userId = update.user?.user_id || update.user_id;
    if (userId) await sendWelcome(env, userId);
    return;
  }

  if (type === 'message_callback') {
    await handleCallback(update, env);
    return;
  }

  const message = extractMessage(update);
  if (!message.senderId) return;

  const senderId = String(message.senderId);
  const text = (message.text || '').trim();

  if (await handleOperatorSetup(env, senderId, text)) return;

  const operatorUserId = await getOperatorUserId(env);
  if (operatorUserId && senderId === String(operatorUserId)) {
    await handleOperatorCommand(env, text);
    return;
  }

  if (!text) {
    await sendWelcome(env, senderId);
    return;
  }

  await handleClientMessage(env, senderId, text, message.chatId);
}

async function handleCallback(update, env) {
  const callback = update.callback || {};
  const payload = String(callback.payload || '').trim();
  const userId = callback.user?.user_id || update.user?.user_id;
  const callbackId = callback.callback_id;

  if (!userId) return;

  if (payload.startsWith('faq:')) {
    const key = payload.slice(4);
    const text = FAQ[key] || 'Напишите вопрос текстом — передам Елене.';
    await answerCallback(env, callbackId, {
      text,
      attachments: [keyboard(mainButtons(env))],
    });
    return;
  }

  if (payload === 'menu:faq') {
    await answerCallback(env, callbackId, {
      text: 'Частые вопросы — выберите тему:',
      attachments: [keyboard(faqButtons())],
    });
    return;
  }

  if (payload === 'menu:back' || payload === 'menu:home') {
    await answerCallback(env, callbackId, {
      text: welcomeText(env),
      attachments: [keyboard(mainButtons(env))],
    });
    return;
  }

  if (payload === 'menu:lena') {
    await env.BOT_STATE.put(`mode:${userId}`, 'to_lena');
    await answerCallback(env, callbackId, {
      text: 'Напишите сообщение — передам Елене. Она ответит здесь или лично.',
      attachments: [keyboard([[btn('← В меню', 'menu:home')]])],
    });
    return;
  }

  if (payload === 'menu:order') {
    await answerCallback(env, callbackId, {
      text:
        'Соберите заказ в каталоге (кнопка ниже) или напишите, что нужно — передам Елене.',
      attachments: [keyboard(mainButtons(env))],
    });
    return;
  }

  await answerCallback(env, callbackId, {
    text: welcomeText(env),
    attachments: [keyboard(mainButtons(env))],
  });
}

async function handleClientMessage(env, senderId, text, chatId) {
  const mode = await env.BOT_STATE.get(`mode:${senderId}`);
  if (mode === 'to_lena') {
    await env.BOT_STATE.delete(`mode:${senderId}`);
    await forwardToLena(env, senderId, text);
    await sendMaxMessage(env, {
      userId: senderId,
      text: 'Передала Елене ✅ Она ответит вам здесь или в личке.',
      attachments: [keyboard(mainButtons(env))],
    });
    return;
  }

  const lower = text.toLowerCase();
  if (lower === '/start' || lower === 'старт' || lower === 'меню') {
    await sendWelcome(env, senderId);
    return;
  }

  if (hasAny(lower, ['доставк', 'самовывоз', 'адрес'])) {
    await sendMaxMessage(env, {
      userId: senderId,
      text: FAQ.delivery,
      attachments: [keyboard(mainButtons(env))],
    });
    return;
  }

  if (hasAny(lower, ['оплат', 'карт', 'предоплат'])) {
    await sendMaxMessage(env, {
      userId: senderId,
      text: FAQ.pay,
      attachments: [keyboard(mainButtons(env))],
    });
    return;
  }

  if (hasAny(lower, ['состав', 'ингредиент', 'сахар', 'мук'])) {
    await sendMaxMessage(env, {
      userId: senderId,
      text: FAQ.ingredients,
      attachments: [keyboard(mainButtons(env))],
    });
    return;
  }

  // Свободный текст → Лене + подтверждение клиенту
  await forwardToLena(env, senderId, text);
  await sendMaxMessage(env, {
    userId: senderId,
    text: 'Приняла сообщение и передала Елене ✅\nПока можете открыть каталог и собрать заказ.',
    attachments: [keyboard(mainButtons(env))],
  });
}

async function forwardToLena(env, senderId, text) {
  const operatorUserId = await getOperatorUserId(env);
  if (!operatorUserId) {
    console.warn('OPERATOR_USER_ID not set — skip forward');
    return;
  }
  await sendMaxMessage(env, {
    userId: operatorUserId,
    text: [
      '💬 Сообщение от клиента (Max)',
      '',
      `user_id: ${senderId}`,
      '',
      text,
      '',
      `Ответить: /reply ${senderId} текст`,
    ].join('\n'),
  });

  // дубль в Google Sheets / GAS, если настроен
  if (env.GAS_WEBHOOK_URL) {
    try {
      const qs = new URLSearchParams({
        action: 'max_message',
        userId: String(senderId),
        text: text.slice(0, 1500),
      });
      await fetch(`${env.GAS_WEBHOOK_URL}?${qs}`, { method: 'GET' });
    } catch (err) {
      console.warn('GAS forward failed', err);
    }
  }
}

async function handleOperatorSetup(env, senderId, text) {
  if (!text.toLowerCase().startsWith('/operator')) return false;
  const [, code = ''] = text.split(/\s+/, 2);
  if (!env.OPERATOR_SETUP_CODE || code !== env.OPERATOR_SETUP_CODE) {
    await sendMaxMessage(env, {
      userId: senderId,
      text: 'Код оператора не подошёл. Проверьте OPERATOR_SETUP_CODE.',
    });
    return true;
  }
  await env.BOT_STATE.put('operatorUserId', String(senderId));
  await sendMaxMessage(env, {
    userId: senderId,
    text: `Готово. Вы — Елена/оператор. user_id: ${senderId}\nОтвет клиенту: /reply USER_ID текст`,
  });
  return true;
}

async function handleOperatorCommand(env, text) {
  const [command = '', clientId = '', ...rest] = text.split(/\s+/);
  const cmd = command.toLowerCase();
  const op = await getOperatorUserId(env);

  if (cmd === '/id') {
    await sendMaxMessage(env, { userId: op, text: `Ваш user_id: ${op}` });
    return;
  }

  if (cmd === '/reply') {
    const reply = rest.join(' ').trim();
    if (!clientId || !reply) {
      await sendMaxMessage(env, {
        userId: op,
        text: 'Формат: /reply USER_ID текст',
      });
      return;
    }
    await sendMaxMessage(env, { userId: clientId, text: reply });
    await sendMaxMessage(env, { userId: op, text: `Отправлено → ${clientId}` });
    return;
  }

  await sendMaxMessage(env, {
    userId: op,
    text: 'Команды: /reply USER_ID текст · /id · /operator CODE (переназначить)',
  });
}

async function sendWelcome(env, userId) {
  await sendMaxMessage(env, {
    userId,
    text: welcomeText(env),
    attachments: [keyboard(mainButtons(env))],
  });
}

function welcomeText(env) {
  return [
    'Здравствуйте! Я помощник Елены — «ПП Фея» 🧁',
    '',
    'Торты, десерты, конфеты и выпечка из натуральных ингредиентов.',
    'Без сахара · Без белой муки · Барнаул',
    '',
    'Откройте каталог или выберите тему ниже.',
  ].join('\n');
}

function mainButtons(env) {
  const mini = env.MINI_APP_URL || 'https://xn--e1atau0d.xn--p1ai/';
  return [
    [linkBtn('🍰 Открыть каталог', mini)],
    [btn('❓ Частые вопросы', 'menu:faq'), btn('🛒 Заказ', 'menu:order')],
    [btn('💬 Написать Елене', 'menu:lena')],
  ];
}

function faqButtons() {
  return [
    [btn('Из чего готовите?', 'faq:ingredients')],
    [btn('Как оплатить?', 'faq:pay')],
    [btn('Доставка и самовывоз', 'faq:delivery')],
    [btn('Можно на сегодня?', 'faq:today')],
    [btn('Для диабетиков', 'faq:diabetes')],
    [btn('Без молока / глютена', 'faq:allergy')],
    [btn('← В меню', 'menu:home')],
  ];
}

function btn(text, payload) {
  return { type: 'callback', text, payload };
}

function linkBtn(text, url) {
  return { type: 'link', text, url };
}

function keyboard(buttons) {
  return { type: 'inline_keyboard', payload: { buttons } };
}

async function sendMaxMessage(env, { userId, chatId, text, attachments }) {
  if (!env.MAX_BOT_TOKEN) throw new Error('MAX_BOT_TOKEN missing');
  const url = new URL('/messages', MAX_API_BASE);
  if (userId) url.searchParams.set('user_id', String(userId));
  if (chatId) url.searchParams.set('chat_id', String(chatId));

  const body = { text };
  if (attachments) body.attachments = attachments;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: env.MAX_BOT_TOKEN,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`MAX API ${response.status}: ${errBody}`);
  }
  return response.json().catch(() => ({}));
}

async function answerCallback(env, callbackId, message) {
  if (!callbackId) {
    // fallback: нельзя ответить на callback — шлём обычное сообщение, если есть user в message
    return;
  }
  const url = new URL('/answers', MAX_API_BASE);
  url.searchParams.set('callback_id', String(callbackId));
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: env.MAX_BOT_TOKEN,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ message }),
  });
  if (!response.ok) {
    const errBody = await response.text();
    console.error('answers error', response.status, errBody);
  }
}

async function getOperatorUserId(env) {
  if (!env.BOT_STATE) return env.OPERATOR_USER_ID || '';
  return (await env.BOT_STATE.get('operatorUserId')) || env.OPERATOR_USER_ID || '';
}

function extractMessage(update) {
  const message =
    update.message ||
    update.update?.message ||
    update.payload?.message ||
    {};
  const sender = message.sender || message.from || update.user || {};
  const chat = message.chat || message.recipient || {};
  const body = message.body || message.content || {};
  return {
    text: String(message.text || body.text || update.text || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 4000),
    senderId: sender.user_id || sender.id || message.user_id || update.user_id,
    chatId: chat.chat_id || chat.id || message.chat_id,
  };
}

async function readJson(request) {
  const raw = await request.text();
  if (!raw) return {};
  return JSON.parse(raw);
}

function withCors(request, response, env) {
  const origin = request.headers.get('origin');
  const headers = new Headers(response.headers);
  if (isAllowedOrigin(origin, env)) {
    headers.set('Access-Control-Allow-Origin', origin || '*');
    headers.set('Vary', 'Origin');
  }
  headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS, GET');
  headers.set('Access-Control-Allow-Headers', 'Content-Type, X-Max-Bot-Api-Secret');
  return new Response(response.body, { status: response.status, headers });
}

function isAllowedOrigin(origin, env) {
  const origins = String(env.SITE_ORIGINS || '*')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (origins.includes('*')) return true;
  if (!origin) return true;
  return origins.includes(origin);
}

function hasAny(text, words) {
  return words.some((w) => text.includes(w));
}

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
