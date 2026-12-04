export function bannerImageUrl(value) {
  if (typeof value !== 'string') return null;
  const link = value.trim();
  if (!/^https:\/\//i.test(link) || link.length > 2048 || /[\s\u0000-\u001f\u007f]/.test(link)) return null;
  try {
    const url = new URL(link);
    if (url.protocol === 'https:' && url.hostname && !url.username && !url.password && url.href.length <= 2048) return url.href;
  } catch { /* Invalid URLs cannot be used as image sources. */ }
  return null;
}
