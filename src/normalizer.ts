import { Address } from './address.js';
import { SimpleAddress } from './simple-address.js';
import { directional as defaultDirectional } from './lookups/directional.js';
import { stateCodes as defaultStateCodes } from './lookups/state-codes.js';
import { streetTypes as defaultStreetTypes } from './lookups/street-types.js';
import { ucwords, ucfirst } from './utils/string.js';
import type {
  NormalizerOptions,
  DirectionalLookup,
  StateCodesLookup,
  StreetTypesLookup,
  ParsedAddress,
} from './types.js';

interface ParsedAddressInternal {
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

/**
 * Address normalizer that parses and normalizes US addresses.
 */
export class Normalizer {
  private directional: DirectionalLookup;
  private streetTypes: StreetTypesLookup;
  private streetTypesList: Record<string, boolean> = {};
  private stateCodes: StateCodesLookup;
  private strictMode: boolean;

  // Regex patterns
  private streetTypeRegexp: string = '';
  private numberRegexp: string = '';
  private fractionRegexp: string = '';
  private stateRegexp: string = '';
  private cityAndStateRegexp: string = '';
  private directRegexp: string = '';
  private zipRegexp: string = '';
  private unitRegexp: string = '';
  private streetRegexp: string = '';
  private placeRegexp: string = '';
  private addressRegexp: RegExp | null = null;

  constructor(options: NormalizerOptions = {}) {
    this.directional = options.directionalLookups ?? defaultDirectional;
    this.stateCodes = options.stateCodesLookups ?? defaultStateCodes;
    this.streetTypes = options.streetTypesLookups ?? defaultStreetTypes;
    this.strictMode = options.strictMode ?? true;
    this.init();
  }

  /**
   * Re-initializes the normalizer. Use after setting new lookups.
   */
  private init(): void {
    this.setupStreetTypeList();
    this.setupRegularExpressions();
  }

  setStrictMode(strictMode: boolean): void {
    this.strictMode = strictMode;
  }

  getStrictMode(): boolean {
    return this.strictMode;
  }

  /**
   * Sets the directional lookups
   */
  setDirectionalLookup(lookups: DirectionalLookup, reinit: boolean = true): void {
    this.directional = lookups;
    if (reinit) {
      this.init();
    }
  }

  /**
   * Sets the state codes lookups
   */
  setStateCodesLookup(lookups: StateCodesLookup, reinit: boolean = true): void {
    this.stateCodes = lookups;
    if (reinit) {
      this.init();
    }
  }

  /**
   * Sets the street types lookups
   */
  setStreetTypesLookup(lookups: StreetTypesLookup, reinit: boolean = true): void {
    this.streetTypes = lookups;
    if (reinit) {
      this.init();
    }
  }

  private setupStreetTypeList(): void {
    this.streetTypesList = {};
    for (const [streetType, streetTypeAbbr] of Object.entries(this.streetTypes)) {
      this.streetTypesList[streetType] = true;
      this.streetTypesList[streetTypeAbbr] = true;
    }
  }

  private setupRegularExpressions(): void {
    this.streetTypeRegexp = Object.keys(this.streetTypesList).join('|');
    this.numberRegexp = '\\d+-?\\d*';
    this.fractionRegexp = '\\d+/\\d+';

    const statesAndCodes: string[] = [];
    for (const [state, code] of Object.entries(this.stateCodes)) {
      statesAndCodes.push(state);
      statesAndCodes.push(code);
    }
    this.stateRegexp = statesAndCodes.join('|').replace(/ /g, '\\s');

    this.cityAndStateRegexp =
      '(?:' +
      '([^\\d,]+?)\\W+' +
      '(' + this.stateRegexp + ')' +
      ')';

    const directionalValues = Object.values(this.directional);
    const expandedDirectionalValues: string[] = [];
    for (const directionalValue of directionalValues) {
      expandedDirectionalValues.push(directionalValue.replace(/(\w)/g, '$1\\.'));
      expandedDirectionalValues.push(directionalValue);
    }
    // Sort longest-first so S.W. matches before S.
    const allDirectionals = [
      ...Object.keys(this.directional),
      ...expandedDirectionalValues,
    ].sort((a, b) => b.length - a.length);
    this.directRegexp = allDirectionals.join('|');

    this.zipRegexp = '(\\d{5})(?:-?(\\d{4})?)';
    this.unitRegexp = '(?:(su?i?te|p\\W*[om]\\W*b(?:ox)?|dept|apt|apartment|ro*m|fl|unit|box)\\W+|#\\W*)([\\w-]+)';

    this.streetRegexp =
      '(?:' +
      '(?:(' + this.directRegexp + ')\\W+' +
      '(' + this.streetTypeRegexp + ')\\b)' +
      '|' +
      '(?:(' + this.directRegexp + ')\\W+)?' +
      '(?:' +
      '([^,]+)' +
      '(?:[^\\w,]+(' + this.streetTypeRegexp + ')\\b)' +
      '(?:[^\\w,]+(' + this.directRegexp + ')\\b)?' +
      '|' +
      '([^,]*\\d)' +
      '(' + this.directRegexp + ')\\b' +
      '|' +
      '([^,]+?)' +
      '(?:[^\\w,]+(' + this.streetTypeRegexp + ')\\b)?' +
      '(?:[^\\w,]+(' + this.directRegexp + ')\\b)?' +
      ')' +
      ')';

    this.placeRegexp =
      '(?:' + this.cityAndStateRegexp + '\\W*)?' +
      '(?:' + this.zipRegexp + ')?';

    const addressRegexpStr =
      '^\\W*' +
      '(' + this.numberRegexp + ')\\W*' +
      '(?:' + this.fractionRegexp + '\\W*)?' +
      this.streetRegexp + '\\W+' +
      '(?:' + this.unitRegexp + '\\W+)?' +
      this.placeRegexp +
      '\\W*$';

    this.addressRegexp = new RegExp(addressRegexpStr, 'i');
  }

  /**
   * Parses the given address
   *
   * @returns Address on success, null on failure
   */
  parse(address: string): Address | null {
    const addressArray = this.parseToArray(address);
    if (!addressArray) {
      return null;
    }

    const result = Address.fromParsedAddress(this.toParsedAddress(addressArray));
    const score = this.scoreParseResult(addressArray);

    // If score is low (embedded street type in street name), try comma insertion
    if (score < 10) {
      const retryResult = this.retryWithCommaInsertion(address);
      if (retryResult) {
        return retryResult;
      }
    }

    return result;
  }

  /**
   * Scores a parse result - lower scores indicate potential mis-parsing
   */
  private scoreParseResult(parsed: ParsedAddressInternal): number {
    let score = 100;

    // Penalize if street name contains an embedded street type followed by a non-type word
    if (parsed.street) {
      const words = parsed.street.split(/\s+/);
      for (let i = 0; i < words.length - 1; i++) {
        const wordLower = words[i].toLowerCase();
        if (this.streetTypesList[wordLower]) {
          // Found a street type word - check if next word is NOT a street type
          const nextWordLower = words[i + 1].toLowerCase();
          if (!this.streetTypesList[nextWordLower]) {
            score -= 100; // Heavy penalty for embedded type
          }
        }
      }
    }

    return score;
  }

  /**
   * Retry parsing by inserting comma after street type boundaries
   */
  private retryWithCommaInsertion(address: string): Address | null {
    // Build regex to find street types in the address
    const streetTypePattern = new RegExp(
      '\\b(' + this.streetTypeRegexp + ')\\b\\s+',
      'gi'
    );

    let bestResult: Address | null = null;
    let bestScore = -Infinity;

    // Try inserting comma after each street type match
    let match: RegExpExecArray | null;
    const tried = new Set<string>();

    streetTypePattern.lastIndex = 0;
    while ((match = streetTypePattern.exec(address)) !== null) {
      const insertPos = match.index + match[0].trimEnd().length;
      const modified = address.slice(0, insertPos) + ',' + address.slice(insertPos);

      if (tried.has(modified)) continue;
      tried.add(modified);

      const parsedArray = this.parseToArray(modified);
      if (parsedArray) {
        const score = this.scoreParseResult(parsedArray);
        if (score > bestScore) {
          bestScore = score;
          bestResult = Address.fromParsedAddress(this.toParsedAddress(parsedArray));
        }
      }
    }

    return bestScore >= 10 ? bestResult : null;
  }

  /**
   * Parses from a 5-part address
   *
   * NOTE: set strict mode to false to return a SimpleAddress if the address parts do not normalize
   *
   * @returns Address on success, SimpleAddress in non-strict mode if normalization fails, null in strict mode if fails
   */
  parseFromComponents(
    address1: string,
    address2: string | null,
    city: string,
    state: string,
    zip: string | null
  ): Address | SimpleAddress | null {
    const address = new SimpleAddress(address1, address2, city, state, zip);
    const parsed = this.parse(address.toString());

    if (!parsed) {
      return this.getStrictMode() ? null : address;
    }

    return parsed;
  }

  private parseToArray(address: string): ParsedAddressInternal | null {
    if (!this.addressRegexp) {
      return null;
    }

    const match = address.match(this.addressRegexp);

    if (!match) {
      return null;
    }

    let street = match[5] ?? null;
    if (!street) {
      street = match[10] ?? null;
      if (!street) {
        street = match[2] ?? null;
      }
    }

    let streetType = match[6] ?? null;
    if (!streetType) {
      streetType = match[3] ?? null;
    }

    let suffix = match[7] ?? null;
    if (!suffix) {
      suffix = match[12] ?? null;
    }

    const parsedAddress: ParsedAddressInternal = {
      number: match[1] ?? null,
      street: street,
      street_type: streetType,
      unit: match[14] ?? null,
      unit_prefix: match[13] ?? null,
      suffix: suffix,
      prefix: match[4] ?? null,
      city: match[15] ?? null,
      state: match[16] ?? null,
      postal_code: match[17] ?? null,
      postal_code_ext: match[18] ?? null,
      street_type2: null,
      prefix2: null,
      suffix2: null,
      street2: null,
    };

    return this.normalizeAddress(parsedAddress);
  }

  private normalizeAddress(addr: ParsedAddressInternal): ParsedAddressInternal {
    addr.state = addr.state ? this.normalizeState(addr.state) : null;
    addr.street_type = addr.street_type ? this.normalizeStreetType(addr.street_type) : null;
    addr.prefix = addr.prefix ? this.normalizeDirectional(addr.prefix) : null;
    addr.suffix = addr.suffix ? this.normalizeDirectional(addr.suffix) : null;
    addr.street = addr.street ? ucwords(addr.street) : null;
    addr.street_type2 = addr.street_type2 ? this.normalizeStreetType(addr.street_type2) : null;
    addr.prefix2 = addr.prefix2 ? this.normalizeDirectional(addr.prefix2) : null;
    addr.suffix2 = addr.suffix2 ? this.normalizeDirectional(addr.suffix2) : null;
    addr.street2 = addr.street2 ? ucwords(addr.street2) : null;
    addr.city = addr.city ? ucwords(addr.city) : null;
    addr.unit_prefix = addr.unit_prefix ? ucfirst(addr.unit_prefix) : null;
    return addr;
  }

  private normalizeState(state: string): string | null {
    if (state.length < 3) {
      return state.toUpperCase();
    }
    const stateLower = state.toLowerCase();
    if (this.stateCodes[stateLower]) {
      return this.stateCodes[stateLower];
    }
    return null;
  }

  private normalizeStreetType(sType: string): string | null {
    const sTypeLower = sType.toLowerCase();
    if (this.streetTypes[sTypeLower]) {
      return ucfirst(this.streetTypes[sTypeLower]);
    }
    if (this.streetTypesList[sTypeLower]) {
      return ucfirst(sTypeLower);
    }
    return null;
  }

  private normalizeDirectional(dir: string): string | null {
    // Strip dots (e.g., "S.W." -> "SW")
    const stripped = dir.replace(/\./g, '');
    if (stripped.length < 3) {
      return stripped.toUpperCase();
    }
    const dirLower = stripped.toLowerCase();
    if (this.directional[dirLower]) {
      return this.directional[dirLower];
    }
    return null;
  }

  private toParsedAddress(internal: ParsedAddressInternal): ParsedAddress {
    return {
      number: internal.number,
      street: internal.street,
      streetType: internal.street_type,
      unit: internal.unit,
      unitPrefix: internal.unit_prefix,
      suffix: internal.suffix,
      prefix: internal.prefix,
      city: internal.city,
      state: internal.state,
      postalCode: internal.postal_code,
      postalCodeExt: internal.postal_code_ext,
      streetType2: internal.street_type2,
      prefix2: internal.prefix2,
      suffix2: internal.suffix2,
      street2: internal.street2,
    };
  }
}
