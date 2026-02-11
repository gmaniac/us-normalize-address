import { sha1 } from './utils/hash.js';
import type { ParsedAddress, AddressComponents } from './types.js';

/**
 * Represents a normalized US address with hashing capabilities.
 */
export class Address {
  protected _number: string | null = null;
  protected _street: string | null = null;
  protected _streetType: string | null = null;
  protected _unit: string | null = null;
  protected _unitPrefix: string | null = null;
  protected _suffix: string | null = null;
  protected _prefix: string | null = null;
  protected _city: string | null = null;
  protected _state: string | null = null;
  protected _postalCode: string | null = null;
  protected _postalCodeExt: string | null = null;
  protected _streetType2: string | null = null;
  protected _prefix2: string | null = null;
  protected _suffix2: string | null = null;
  protected _street2: string | null = null;

  // Memoized hash values
  protected _hash: string | null = null;
  protected _fullHash: string | null = null;
  protected _streetHash: string | null = null;

  /**
   * Factory to generate from a parsed address object
   */
  static fromParsedAddress(address: ParsedAddress): Address {
    return new Address()
      .setNumber(address.number)
      .setStreet(address.street)
      .setStreetType(address.streetType)
      .setUnit(address.unit)
      .setUnitPrefix(address.unitPrefix)
      .setSuffix(address.suffix)
      .setPrefix(address.prefix)
      .setCity(address.city)
      .setState(address.state)
      .setPostalCode(address.postalCode)
      .setPostalCodeExt(address.postalCodeExt)
      .setStreetType2(address.streetType2)
      .setPrefix2(address.prefix2)
      .setSuffix2(address.suffix2)
      .setStreet2(address.street2);
  }

  /**
   * Gets the individual pieces of the address
   */
  getAddressComponents(): AddressComponents {
    return {
      number: this.getNumber(),
      street: this.getStreet(),
      street_type: this.getStreetType(),
      unit: this.getUnit(),
      unit_prefix: this.getUnitPrefix(),
      suffix: this.getSuffix(),
      prefix: this.getPrefix(),
      city: this.getCity(),
      state: this.getState(),
      postal_code: this.getPostalCode(),
      postal_code_ext: this.getPostalCodeExt(),
      street_type2: this.getStreetType2(),
      prefix2: this.getPrefix2(),
      suffix2: this.getSuffix2(),
      street2: this.getStreet2(),
    };
  }

  /**
   * Formats the address as a two line string
   */
  toString(): string {
    const line1 = this.getLineOne();
    const line2 = this.getLineTwo();
    if (line1 && line2) {
      return `${line1}, ${line2}`;
    }
    return line1 + line2;
  }

  /**
   * Formats the address as a two line string, returned as a two element array
   */
  toArray(): [string, string] {
    return [this.getLineOne(), this.getLineTwo()];
  }

  /**
   * Gets the street hash (hash of street components only, without number)
   */
  getStreetHash(): string {
    if (this._streetHash) {
      return this._streetHash;
    }

    const data = (
      (this._prefix ?? '') +
      (this._street ?? '') +
      (this._streetType ?? '') +
      (this._suffix ?? '')
    ).toLowerCase();

    this._streetHash = sha1(data);
    return this._streetHash;
  }

  /**
   * Gets the full hash (of all address components, including zip code)
   */
  getFullHash(): string {
    if (this._fullHash) {
      return this._fullHash;
    }
    this._fullHash = sha1(this.toString().toLowerCase());
    return this._fullHash;
  }

  /**
   * Gets the address hash (of all components MINUS the zip code)
   *
   * NOTE: zip codes have the potential to change, and something like 4% of
   * ZIP codes change every month, so this hash is likely the better comparison
   */
  getHash(): string {
    if (this._hash) {
      return this._hash;
    }
    const line1 = this.getLineOne();
    const line2 = this.getLineTwo(false);
    const data = line1 && line2 ? `${line1}, ${line2}` : line1;
    this._hash = sha1(data.toLowerCase());
    return this._hash;
  }

  /**
   * Is this address is the same as another address?
   *
   * @param address - The address to compare
   * @param fullHash - Use full hash comparison (with zip) vs without zip
   */
  is(address: Address, fullHash: boolean = false): boolean {
    if (fullHash) {
      return this.getFullHash() === address.getFullHash();
    }
    return this.getHash() === address.getHash();
  }

  /**
   * Is this address on the same street as another address?
   */
  isSameStreet(address: Address): boolean {
    return this.getStreetHash() === address.getStreetHash();
  }

  /**
   * Gets the first line of a formatted address
   */
  protected getLineOne(): string {
    let line = this._number ?? '';
    line += this._prefix ? ` ${this._prefix}` : '';
    line += this._street ? ` ${this._street}` : '';
    line += this._streetType ? ` ${this._streetType}` : '';
    line += this._suffix ? ` ${this._suffix}` : '';
    if (this._unitPrefix && this._unit) {
      line += ` ${this._unitPrefix}`;
      line += ` ${this._unit}`;
    } else if (!this._unitPrefix && this._unit) {
      line += ` #${this._unit}`;
    }
    return line;
  }

  /**
   * Gets the second line of a formatted address
   *
   * @param withZip - Include/exclude zip code
   */
  protected getLineTwo(withZip: boolean = true): string {
    let line = this._city ?? '';
    line += this._state ? `, ${this._state}` : '';
    if (withZip) {
      line += this._postalCode ? ` ${this._postalCode}` : '';
      line += this._postalCodeExt ? `-${this._postalCodeExt}` : '';
    }
    return line;
  }

  // Getters
  getNumber(): string | null {
    return this._number;
  }

  getStreet(): string | null {
    return this._street;
  }

  getStreetType(): string | null {
    return this._streetType;
  }

  getUnit(): string | null {
    return this._unit;
  }

  getUnitPrefix(): string | null {
    return this._unitPrefix;
  }

  getSuffix(): string | null {
    return this._suffix;
  }

  getPrefix(): string | null {
    return this._prefix;
  }

  getCity(): string | null {
    return this._city;
  }

  getState(): string | null {
    return this._state;
  }

  getPostalCode(): string | null {
    return this._postalCode;
  }

  getPostalCodeExt(): string | null {
    return this._postalCodeExt;
  }

  getStreetType2(): string | null {
    return this._streetType2;
  }

  getPrefix2(): string | null {
    return this._prefix2;
  }

  getSuffix2(): string | null {
    return this._suffix2;
  }

  getStreet2(): string | null {
    return this._street2;
  }

  // Fluent Setters
  setNumber(value: string | null): this {
    this._number = value;
    return this;
  }

  setStreet(value: string | null): this {
    this._street = value;
    return this;
  }

  setStreetType(value: string | null): this {
    this._streetType = value;
    return this;
  }

  setUnit(value: string | null): this {
    this._unit = value;
    return this;
  }

  setUnitPrefix(value: string | null): this {
    this._unitPrefix = value;
    return this;
  }

  setSuffix(value: string | null): this {
    this._suffix = value;
    return this;
  }

  setPrefix(value: string | null): this {
    this._prefix = value;
    return this;
  }

  setCity(value: string | null): this {
    this._city = value;
    return this;
  }

  setState(value: string | null): this {
    this._state = value;
    return this;
  }

  setPostalCode(value: string | null): this {
    this._postalCode = value;
    return this;
  }

  setPostalCodeExt(value: string | null): this {
    this._postalCodeExt = value;
    return this;
  }

  setStreetType2(value: string | null): this {
    this._streetType2 = value;
    return this;
  }

  setPrefix2(value: string | null): this {
    this._prefix2 = value;
    return this;
  }

  setSuffix2(value: string | null): this {
    this._suffix2 = value;
    return this;
  }

  setStreet2(value: string | null): this {
    this._street2 = value;
    return this;
  }
}
