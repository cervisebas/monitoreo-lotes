import { getCloudflareContext } from '@opennextjs/cloudflare';

async function proxyToApi(request: Request) {
  const { env } = getCloudflareContext();
  const target = new URL(request.url);
  target.pathname = target.pathname.replace(/^\/api(?=\/|$)/, '') || '/';
  return env.API.fetch(new Request(target, request));
}

export const GET = proxyToApi;
export const POST = proxyToApi;
export const PUT = proxyToApi;
export const PATCH = proxyToApi;
export const DELETE = proxyToApi;
