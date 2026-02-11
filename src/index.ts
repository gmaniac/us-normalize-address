// Main classes
export { Normalizer } from './normalizer.js';
export { Address } from './address.js';
export { SimpleAddress } from './simple-address.js';

// Error class
export { AddressNotNormalizedError } from './errors/address-not-normalized.js';

// Types
export type {
  NormalizerOptions,
  DirectionalLookup,
  StateCodesLookup,
  StreetTypesLookup,
  ParsedAddress,
  AddressComponents,
} from './types.js';

// Lookups
export { directional, stateCodes, streetTypes } from './lookups/index.js';

// Convenience functions
import { Normalizer } from './normalizer.js';
import type { NormalizerOptions } from './types.js';
import type { Address } from './address.js';
import type { SimpleAddress } from './simple-address.js';

/**
 * Parse a single-line address string.
 *
 * @param address - Full address as a single string
 * @param options - Normalizer options
 * @returns Parsed Address or null if parsing fails
 */
export function parseAddress(
  address: string,
  options?: NormalizerOptions
): Address | null {
  const normalizer = new Normalizer(options);
  return normalizer.parse(address);
}

/**
 * Parse address from individual components.
 *
 * @param address1 - Street address line 1
 * @param address2 - Street address line 2 (optional)
 * @param city - City name
 * @param state - State code or name
 * @param zip - ZIP code (optional)
 * @param options - Normalizer options
 * @returns Parsed Address, SimpleAddress (in non-strict mode), or null
 */
export function parseAddressFromComponents(
  address1: string,
  address2: string | null,
  city: string,
  state: string,
  zip: string | null,
  options?: NormalizerOptions
): Address | SimpleAddress | null {
  const normalizer = new Normalizer(options);
  return normalizer.parseFromComponents(address1, address2, city, state, zip);
}
