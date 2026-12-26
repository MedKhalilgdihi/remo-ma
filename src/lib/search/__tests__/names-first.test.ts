import { describe, it, expect } from 'vitest';
import { namesFirst } from '../names-first';

const products = [
  'Mini clavier et souris sans fil Bluetooth',
  'Écouteurs filaires Type-C',
  'Coque Silicone iPhone 16 – Mayaxess Noir',
  'Chargeur de voiture 4 en 1',
  'Coque iPhone 16 Pro',
].map(fr => ({ name: { fr } }));
const names = (q: string) => namesFirst(q, products).map(p => p.name.fr);

describe('namesFirst', () => {
  it('puts the products named like the query first, the others after, in their order', () => {
    expect(names('iPhone 16')).toEqual([
      'Coque Silicone iPhone 16 – Mayaxess Noir',
      'Coque iPhone 16 Pro',
      'Mini clavier et souris sans fil Bluetooth',
      'Écouteurs filaires Type-C',
      'Chargeur de voiture 4 en 1',
    ]);
  });

  it('ignores accents and completes the last word', () => {
    expect(names('ecouteur')[0]).toBe('Écouteurs filaires Type-C');
    expect(names('coque iph')).toHaveLength(5);
    expect(names('coque iph')[0]).toContain('iPhone 16');
  });

  it('keeps every product and the order when no name fits', () => {
    expect(names('manette')).toEqual(products.map(p => p.name.fr));
    expect(names('  ')).toEqual(products.map(p => p.name.fr));
  });
});
