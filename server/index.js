export default {
  async fetch(request, env) {
    const acceptsHtml = request.headers.get('accept')?.includes('text/html')
    const url = new URL(request.url)
    if (request.method === 'GET' && acceptsHtml && !url.pathname.split('/').at(-1).includes('.')) {
      const entryUrl = new URL('/', request.url)
      return env.ASSETS.fetch(new Request(entryUrl, request))
    }
    const response = await env.ASSETS.fetch(request)
    if (response.status === 404 && request.method === 'GET' && acceptsHtml) {
      const fallbackUrl = new URL('/', request.url)
      return env.ASSETS.fetch(new Request(fallbackUrl, request))
    }
    return response
  },
}
