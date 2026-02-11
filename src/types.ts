/**
 * Lookup tables for address normalization
 */
export interface DirectionalLookup {
  [key: string]: string;
}

export interface StateCodesLookup {
  [key: string]: string;
}

export interface StreetTypesLookup {
  [key: string]: string;
}

/**
 * Options for the Normalizer constructor
 */
export interface NormalizerOptions {
  directionalLookups?: DirectionalLookup;
  stateCodesLookups?: StateCodesLookup;
  streetTypesLookups?: StreetTypesLookup;
  strictMode?: boolean;
}

/**
 * Parsed address components from the normalizer
 */
export interface ParsedAddress {
  number: string | null;
  street: string | null;
  streetType: string | null;
  unit: string | null;
  unitPrefix: string | null;
  suffix: string | null;
  prefix: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  postalCodeExt: string | null;
  streetType2: string | null;
  prefix2: string | null;
  suffix2: string | null;
  street2: string | null;
}

/**
 * Address components returned by getAddressComponents()
 */
export interface AddressComponents {
  number: string | null;
  street: string | null;
  street_type: string | null;
  unit: string | null;
  unit_prefix: string | null;
  suffix: string | null;
  prefix: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  postal_code_ext: string | null;
  street_type2: string | null;
  prefix2: string | null;
  suffix2: string | null;
  street2: string | null;
}
