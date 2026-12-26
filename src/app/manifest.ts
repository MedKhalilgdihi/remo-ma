import type { MetadataRoute } from 'next';

/**
 * /manifest.webmanifest — name, colour and icons when a shopper adds the store
 * to the home screen. No `start_url`: the icon opens the page it was added
 * from, so an Arabic shopper comes back to the Arabic store.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name:             'Remo.ma',
    short_name:       'Remo',
    display:          'browser',
    background_color: '#FFFFFF',
    theme_color:      '#047857',
    icons: [
      { src: '/icons/icon-192.png',          sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png',          sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
