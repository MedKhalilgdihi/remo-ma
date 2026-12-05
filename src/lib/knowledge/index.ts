/**
 * lib/knowledge/index.ts
 * Public API for the Entity Graph knowledge layer.
 */

export type {
  UseCase,
  UseCaseChain,
  RelationType,
  EntityRelation,
  DeviceEntity,
  EcosystemEntity,
  BrandKnowledge,
} from './EntityGraph';

export {
  USE_CASE_CHAINS,
  ECOSYSTEMS,
  DEVICE_ENTITIES,
  resolveDevice,
  getEcosystem,
  getDeviceEcosystem,
  getUseCaseChains,
  inferDeviceFromProduct,
  getEcosystemAccessories,
  areEcosystemPair,
  getEntityGraphJsonLd,
} from './EntityGraph';
