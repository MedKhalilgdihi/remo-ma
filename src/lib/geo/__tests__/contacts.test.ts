import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatWhatsAppNumber, getPublicWhatsAppNumber, getSocialLinks } from '../facts';
import { buildOrganizationSchema } from '@/lib/seo/schemas';

afterEach(() => vi.unstubAllEnvs());

describe('shop contacts', () => {
  it('publishes the owner’s number and profiles without any hosting variable', () => {
    vi.stubEnv('NEXT_PUBLIC_WHATSAPP_NUMBER', '');
    vi.stubEnv('NEXT_PUBLIC_INSTAGRAM_URL', '');
    vi.stubEnv('NEXT_PUBLIC_FACEBOOK_URL', '');
    expect(getPublicWhatsAppNumber()).toBe('212762375303');
    const org = buildOrganizationSchema('fr') as Record<string, unknown>;
    expect(org.telephone).toBe('+212762375303');
    expect(org.sameAs).toEqual([
      'https://www.instagram.com/remo.mar0c/',
      'https://www.facebook.com/Remomaroc.company/',
    ]);
  });

  it('ignores a placeholder number or a link to another site in the hosting variables', () => {
    vi.stubEnv('NEXT_PUBLIC_WHATSAPP_NUMBER', '+212 600-000000');
    vi.stubEnv('NEXT_PUBLIC_INSTAGRAM_URL', 'https://example.com/remo');
    expect(getPublicWhatsAppNumber()).toBe('212762375303');
    expect(getSocialLinks().instagram).toBe('https://www.instagram.com/remo.mar0c/');
  });

  it('lets a valid hosting variable win', () => {
    vi.stubEnv('NEXT_PUBLIC_WHATSAPP_NUMBER', '+212 611-223344');
    expect(getPublicWhatsAppNumber()).toBe('212611223344');
  });

  it('writes the number the way the owner does', () => {
    expect(formatWhatsAppNumber('212762375303')).toBe('+212 762-375303');
    expect(formatWhatsAppNumber('33612345678')).toBe('+33612345678');
  });
});
