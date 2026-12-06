/**
 * Прокси сайта ПП Фея через Cloudflare Worker.
 * Клиенты из РФ ходят на *.workers.dev / кастомный домен на CF,
 * Worker тянет origin с GitHub Pages (доступен с edge CF).
 */
export default {
  async fetch(request, env) {
    const incoming = new URL(request.url);
    if (incoming.pathname === '/health') {
      return new Response('ok', { status: 200 });
    }

    const originBase = (env.ORIGIN || 'https://elenavsemogu.github.io').replace(/\/$/, '');
    const prefix = (env.ORIGIN_PATH_PREFIX || '').replace(/\/$/, '');

    // / → /lena-alpatova/ ; остальное — относительно префикса
    let path = incoming.pathname;
    if (path === '/' || path === '') {
      path = `${prefix}/`;
    } else if (prefix && !path.startsWith(prefix + '/') && path !== prefix) {
      path = `${prefix}${path}`;
    }

    const target = `${originBase}${path}${incoming.search}`;
    const headers = new Headers(request.headers);
    headers.delete('host');
    headers.delete('cf-connecting-ip');
    headers.delete('cf-ipcountry');
    headers.delete('cf-ray');
    headers.set('accept-encoding', 'gzip, br');

    const init = {
      method: request.method,
      headers,
      redirect: 'follow',
    };
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      init.body = request.body;
      // @ts-ignore
      init.duplex = 'half';
    }

    const upstream = await fetch(target, init);
    const outHeaders = new Headers(upstream.headers);
    // чтобы HTML/ассеты кэшировались на edge
    if (request.method === 'GET' && upstream.status === 200) {
      const ct = outHeaders.get('content-type') || '';
      if (ct.includes('text/html')) {
        outHeaders.set('cache-control', 'public, max-age=60, s-maxage=300');
      } else if (ct.includes('image/') || ct.includes('javascript') || ct.includes('css')) {
        outHeaders.set('cache-control', 'public, max-age=86400, s-maxage=604800');
      }
    }
    outHeaders.set('x-pp-fairy-proxy', '1');

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: outHeaders,
    });
  },
};
