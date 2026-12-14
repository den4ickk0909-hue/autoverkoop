// Unsplash images can be resized by the CDN — ask for the size we need.
const UNSPLASH = 'https://images.unsplash.com/'

export function imgUrl(url, width = 1200) {
  if (!url) return ''
  if (url.startsWith(UNSPLASH)) {
    const base = url.split('?')[0]
    return `${base}?auto=format&fit=crop&w=${width}&q=${width > 1000 ? 80 : 72}`
  }
  return url
}

export function imgSrcSet(url, widths = [480, 800, 1200, 1800]) {
  if (!url || !url.startsWith(UNSPLASH)) return undefined
  return widths.map((w) => `${imgUrl(url, w)} ${w}w`).join(', ')
}
