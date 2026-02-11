import { Address } from './address.js';
import { AddressNotNormalizedError } from './errors/address-not-normalized.js';

/**
 * A non-normalized version of Address to make use of hashing.
 * Use this when you have address components that cannot be fully normalized.
 */
export class SimpleAddress extends Address {
  protected _address1: string;
  protected _address2: string | null;

  constructor(
    address1: string,
    address2: string | null,
    city: string,
    state: string,
    postalCode: string | null
  ) {
    super();
    this._address1 = address1;
    this._address2 = address2;
    this._city = city;
    this._state = state;
    this._postalCode = postalCode;
  }

  /**
   * @override
   */
  protected getLineOne(): string {
    if (!this._address2) {
      return this._address1;
    }
    return `${this._address1} ${this._address2}`;
  }

  /**
   * @override
   * Throws an error because SimpleAddress cannot compute a street hash
   */
  getStreetHash(): string {
    throw new AddressNotNormalizedError(
      'Address is not normalized and cannot hash the street.'
    );
  }

  /**
   * Helper to get an address hash from 5-part address
   */
  static hashFromParts(
    address1: string,
    address2: string | null,
    city: string,
    state: string,
    postalCode: string | null = null
  ): string {
    const address = new SimpleAddress(address1, address2, city, state, postalCode);
    return address.getHash();
  }

  /**
   * Helper to get a full address hash from 5-part address
   */
  static fullHashFromParts(
    address1: string,
    address2: string | null,
    city: string,
    state: string,
    postalCode: string | null = null
  ): string {
    const address = new SimpleAddress(address1, address2, city, state, postalCode);
    return address.getFullHash();
  }
}
