/**
 * SMO — Social Media Optimization Library
 * Public API barrel
 *
 * @example
 * import { buildProductCaption, buildWhatsAppUrl, buildSocialMeta } from '@/lib/smo';
 */

export type { SocialPlatform, CaptionLocale } from './captions';
export {
  buildProductCaption,
  buildGuideCaption,
  buildHashtags,
} from './captions';

export type { ShareTarget } from './share-urls';
export {
  buildWhatsAppUrl,
  buildWhatsAppSupportUrl,
  buildFacebookUrl,
  buildXUrl,
  buildPinterestUrl,
  buildTelegramUrl,
  buildProductShareTarget,
  buildGuideShareTarget,
} from './share-urls';

export type { PageSMOMeta, UTMParams } from './meta';
export {
  buildSocialMeta,
  buildUTMUrl,
  buildSocialHook,
} from './meta';
