import { describe, expect, it } from 'vitest';
import { optimizedCreativeUrl } from '../lib/creative-delivery';

describe('private creative delivery', () => {
  it('preserves signed access while requesting an uncropped preview', () => {
    const result = new URL(optimizedCreativeUrl('https://example.test/storage/v1/object/sign/creatives/entries/a.png?token=test', 600));
    expect(result.pathname).toBe('/storage/v1/render/image/sign/creatives/entries/a.png');
    expect(result.searchParams.get('token')).toBe('test');
    expect(result.searchParams.get('resize')).toBe('contain');
    expect(result.searchParams.get('width')).toBe('600');
  });
  it('leaves local draft URLs and unsupported hosts untouched', () => {
    expect(optimizedCreativeUrl('blob:local-draft')).toBe('blob:local-draft');
    expect(optimizedCreativeUrl('https://example.test/photo.png')).toBe('https://example.test/photo.png');
  });
});