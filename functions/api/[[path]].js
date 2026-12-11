// Cloudflare Pages Function: repassa /api/* para a API (Render), no mesmo dominio do front.
// Assim o cookie HttpOnly do refresh token (SameSite=Strict) e de primeira parte, sem CORS.
// API_ORIGIN vem das variaveis do projeto no Pages (ex.: https://fincontrol-api.onrender.com).
export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const destino = new URL(url.pathname.replace(/^\/api/, '') + url.search, env.API_ORIGIN);

  const headers = new Headers(request.headers);
  headers.delete('host');
  headers.set('x-forwarded-host', url.host);
  headers.set('x-forwarded-proto', 'https');

  const temCorpo = !['GET', 'HEAD'].includes(request.method);
  const resposta = await fetch(destino, {
    method: request.method,
    headers,
    body: temCorpo ? request.body : undefined,
    redirect: 'manual',
  });

  const saida = new Response(resposta.body, resposta);
  // a API grava o cookie em Path=/auth; no dominio do front a rota e /api/auth
  const cookies = resposta.headers.getSetCookie ? resposta.headers.getSetCookie() : [];
  if (cookies.length) {
    saida.headers.delete('set-cookie');
    for (const cookie of cookies) {
      saida.headers.append('set-cookie', cookie.replace(/Path=\/auth/i, 'Path=/api/auth'));
    }
  }
  return saida;
}
