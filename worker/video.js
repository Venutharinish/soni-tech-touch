const videos = new Set([
  '/media/soni-tech-touch-film.mp4',
  '/media/hero-loop-desktop.mp4',
  '/media/hero-loop-mobile.mp4',
  '/media/homepage-intro-desktop.mp4',
  '/media/homepage-intro-mobile.mp4',
])

export default {
  async fetch(request, env) {
    if (!videos.has(new URL(request.url).pathname) ||
        (request.method !== 'GET' && request.method !== 'HEAD')) {
      return env.ASSETS.fetch(request)
    }

    const range = request.method === 'GET' && request.headers.get('Range')
    const requestedBytes = range && /^bytes=(\d*)-(\d*)$/i.exec(range)
    const headers = new Headers(request.headers)
    headers.delete('Range')
    headers.delete('If-Range')

    const asset = await env.ASSETS.fetch(new Request(request, { headers }))
    if (asset.status !== 200) return asset

    const responseHeaders = new Headers(asset.headers)
    responseHeaders.set('Accept-Ranges', 'bytes')
    const ifRange = request.headers.get('If-Range')
    const etag = asset.headers.get('ETag')
    const lastModified = asset.headers.get('Last-Modified')
    const matchesIfRange = !ifRange ||
      (etag && !etag.startsWith('W/') && ifRange === etag) ||
      (lastModified && ifRange === lastModified)

    if (!requestedBytes || (!requestedBytes[1] && !requestedBytes[2]) || !matchesIfRange) {
      return new Response(asset.body, { status: 200, headers: responseHeaders })
    }

    const file = await asset.arrayBuffer()
    const size = file.byteLength
    const start = requestedBytes[1] ? Number(requestedBytes[1]) : Math.max(0, size - Number(requestedBytes[2]))
    const end = requestedBytes[1] && requestedBytes[2] ? Math.min(size - 1, Number(requestedBytes[2])) : size - 1

    responseHeaders.delete('Content-Encoding')
    if (start >= size || end < start) {
      responseHeaders.set('Content-Range', 'bytes */' + size)
      responseHeaders.set('Content-Length', '0')
      return new Response(null, { status: 416, headers: responseHeaders })
    }

    responseHeaders.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size)
    responseHeaders.set('Content-Length', String(end - start + 1))
    return new Response(file.slice(start, end + 1), { status: 206, headers: responseHeaders })
  }
}
