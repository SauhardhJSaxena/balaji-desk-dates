/** Keep signed private access; only change the storage delivery endpoint. */
export function optimizedCreativeUrl(original: string, width = 1000): string {
  try {
    const url = new URL(original);
    if (!url.pathname.includes('/storage/v1/object/sign/creatives/')) return original;
    url.pathname = url.pathname.replace('/object/sign/', '/render/image/sign/');
    url.searchParams.set('width', String(width));
    url.searchParams.set('resize', 'contain');
    url.searchParams.set('quality', '80');
    return url.href;
  } catch {
    return original;
  }
}