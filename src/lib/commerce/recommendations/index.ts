// Ecosystem
export {
  getEcosystemProducts,
  getFrequentlyBought,
  getBrandEcosystem,
  getSetupCompletions,
} from './ecosystem';

// Bundles
export { buildBundle, bestBundle, buildBundleSet } from './bundles';

// Cross-sell
export { getCrossSell, getMightAlsoNeed } from './crossSell';

// Scoring utilities
export { scoreProducts, topN, avgPrice } from './scoring';
