import { describe, it, expect } from 'vitest';
import { Normalizer, Address } from '../src/index.js';

describe('Address', () => {
  describe('hashing', () => {
    it('generates correct hashes', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St. NE, Minneapolis, MN 55401');

      expect(address).not.toBeNull();
      expect(address!.getHash()).toBe('9bdbf17a475a0129c0546fc210ef46cb914338d0');
      expect(address!.getFullHash()).toBe('c4ced80b9489911b4a66712470833242597aa032');
      expect(address!.getStreetHash()).toBe('f7f77f11493cccb50c5827dff7cb8b26d31f8442');
    });

    it('produces same hash for same address with different zip', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St. NE, Minneapolis, MN 55401');
      const sameAddressDiffZip = normalizer.parse('1234 Main St. NE, Minneapolis, MN 55402');

      expect(address).not.toBeNull();
      expect(sameAddressDiffZip).not.toBeNull();

      // Hash without zip should be the same
      expect(address!.getHash()).toBe(sameAddressDiffZip!.getHash());
      // Full hash with zip should be different
      expect(address!.getFullHash()).not.toBe(sameAddressDiffZip!.getFullHash());
    });

    it('produces same hashes for differently formatted same address', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St. NE, Minneapolis, MN 55401');
      const sameAddress = normalizer.parse('1234 Main Street Northeast, Minneapolis, Minnesota 55401');

      expect(address).not.toBeNull();
      expect(sameAddress).not.toBeNull();

      expect(address!.getHash()).toBe(sameAddress!.getHash());
      expect(address!.getFullHash()).toBe(sameAddress!.getFullHash());
      expect(address!.getStreetHash()).toBe(sameAddress!.getStreetHash());
    });

    it('produces same street hash for different numbers on same street', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St. NE, Minneapolis, MN 55401');
      const differentNumberAddress = normalizer.parse('5678 Main Street Northeast, Minneapolis, Minnesota 55401');

      expect(address).not.toBeNull();
      expect(differentNumberAddress).not.toBeNull();

      expect(address!.getStreetHash()).toBe(differentNumberAddress!.getStreetHash());
      expect(address!.getFullHash()).not.toBe(differentNumberAddress!.getFullHash());
    });
  });

  describe('comparison methods', () => {
    it('is() returns true for same addresses', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St. NE, Minneapolis, MN 55401');
      const sameAddress = normalizer.parse('1234 Main Street Northeast, Minneapolis, Minnesota 55401');

      expect(address).not.toBeNull();
      expect(sameAddress).not.toBeNull();

      expect(address!.is(sameAddress!)).toBe(true);
      expect(sameAddress!.is(address!)).toBe(true);
      expect(address!.is(sameAddress!, true)).toBe(true);
      expect(sameAddress!.is(address!, true)).toBe(true);
    });

    it('isSameStreet() returns true for addresses on same street', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St. NE, Minneapolis, MN 55401');
      const differentNumberAddress = normalizer.parse('5678 Main Street Northeast, Minneapolis, Minnesota 55401');

      expect(address).not.toBeNull();
      expect(differentNumberAddress).not.toBeNull();

      expect(address!.isSameStreet(differentNumberAddress!)).toBe(true);
      expect(differentNumberAddress!.isSameStreet(address!)).toBe(true);
    });
  });

  describe('factory and accessors', () => {
    it('fromParsedAddress creates address correctly', () => {
      const address = Address.fromParsedAddress({
        number: '1234',
        street: 'Main',
        streetType: 'St',
        unit: '101',
        unitPrefix: 'Apt',
        suffix: 'NE',
        prefix: null,
        city: 'Minneapolis',
        state: 'MN',
        postalCode: '55401',
        postalCodeExt: null,
        streetType2: null,
        prefix2: null,
        suffix2: null,
        street2: null,
      });

      expect(address.getNumber()).toBe('1234');
      expect(address.getStreet()).toBe('Main');
      expect(address.getStreetType()).toBe('St');
      expect(address.getUnit()).toBe('101');
      expect(address.getUnitPrefix()).toBe('Apt');
      expect(address.getSuffix()).toBe('NE');
      expect(address.getCity()).toBe('Minneapolis');
      expect(address.getState()).toBe('MN');
      expect(address.getPostalCode()).toBe('55401');
    });

    it('getAddressComponents returns correct structure', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St. NE, Minneapolis, MN 55401');

      expect(address).not.toBeNull();
      const components = address!.getAddressComponents();

      expect(components).toHaveProperty('number');
      expect(components).toHaveProperty('street');
      expect(components).toHaveProperty('street_type');
      expect(components).toHaveProperty('unit');
      expect(components).toHaveProperty('unit_prefix');
      expect(components).toHaveProperty('suffix');
      expect(components).toHaveProperty('prefix');
      expect(components).toHaveProperty('city');
      expect(components).toHaveProperty('state');
      expect(components).toHaveProperty('postal_code');
      expect(components).toHaveProperty('postal_code_ext');
    });

    it('toArray returns two-element array', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St. NE, Minneapolis, MN 55401');

      expect(address).not.toBeNull();
      const arr = address!.toArray();

      expect(arr).toHaveLength(2);
      expect(typeof arr[0]).toBe('string');
      expect(typeof arr[1]).toBe('string');
    });
  });

  describe('toString edge cases', () => {
    it('handles address with minimal components', () => {
      const address = Address.fromParsedAddress({
        number: '1234',
        street: 'Main',
        streetType: null,
        unit: null,
        unitPrefix: null,
        suffix: null,
        prefix: null,
        city: null,
        state: null,
        postalCode: null,
        postalCodeExt: null,
        streetType2: null,
        prefix2: null,
        suffix2: null,
        street2: null,
      });

      // Should not crash and return valid string
      const result = address.toString();
      expect(result).toContain('1234');
      expect(result).toContain('Main');
    });

    it('handles address without city/state', () => {
      const address = Address.fromParsedAddress({
        number: '1234',
        street: 'Main',
        streetType: 'St',
        unit: null,
        unitPrefix: null,
        suffix: null,
        prefix: null,
        city: null,
        state: null,
        postalCode: null,
        postalCodeExt: null,
        streetType2: null,
        prefix2: null,
        suffix2: null,
        street2: null,
      });

      const result = address.toString();
      expect(result).toBe('1234 Main St');
    });

    it('handles address with ZIP code extension', () => {
      const address = Address.fromParsedAddress({
        number: '1234',
        street: 'Main',
        streetType: 'St',
        unit: null,
        unitPrefix: null,
        suffix: null,
        prefix: null,
        city: 'Minneapolis',
        state: 'MN',
        postalCode: '55401',
        postalCodeExt: '1234',
        streetType2: null,
        prefix2: null,
        suffix2: null,
        street2: null,
      });

      const result = address.toString();
      expect(result).toBe('1234 Main St, Minneapolis, MN 55401-1234');
    });
  });

  describe('fluent setters', () => {
    it('setters return this for chaining', () => {
      const address = new Address();

      const result = address
        .setNumber('1234')
        .setStreet('Main')
        .setStreetType('St')
        .setCity('Minneapolis')
        .setState('MN')
        .setPostalCode('55401');

      expect(result).toBe(address);
      expect(address.getNumber()).toBe('1234');
      expect(address.getStreet()).toBe('Main');
    });

    it('all setters work correctly', () => {
      const address = new Address();

      address
        .setNumber('1234')
        .setStreet('Main')
        .setStreetType('St')
        .setUnit('101')
        .setUnitPrefix('Apt')
        .setSuffix('NE')
        .setPrefix('N')
        .setCity('Minneapolis')
        .setState('MN')
        .setPostalCode('55401')
        .setPostalCodeExt('1234')
        .setStreetType2('Ave')
        .setPrefix2('S')
        .setSuffix2('SW')
        .setStreet2('Oak');

      expect(address.getNumber()).toBe('1234');
      expect(address.getStreet()).toBe('Main');
      expect(address.getStreetType()).toBe('St');
      expect(address.getUnit()).toBe('101');
      expect(address.getUnitPrefix()).toBe('Apt');
      expect(address.getSuffix()).toBe('NE');
      expect(address.getPrefix()).toBe('N');
      expect(address.getCity()).toBe('Minneapolis');
      expect(address.getState()).toBe('MN');
      expect(address.getPostalCode()).toBe('55401');
      expect(address.getPostalCodeExt()).toBe('1234');
      expect(address.getStreetType2()).toBe('Ave');
      expect(address.getPrefix2()).toBe('S');
      expect(address.getSuffix2()).toBe('SW');
      expect(address.getStreet2()).toBe('Oak');
    });
  });

  describe('hash memoization', () => {
    it('returns memoized hash on subsequent calls', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St. NE, Minneapolis, MN 55401');

      expect(address).not.toBeNull();

      const hash1 = address!.getHash();
      const hash2 = address!.getHash();
      expect(hash1).toBe(hash2);

      const fullHash1 = address!.getFullHash();
      const fullHash2 = address!.getFullHash();
      expect(fullHash1).toBe(fullHash2);

      const streetHash1 = address!.getStreetHash();
      const streetHash2 = address!.getStreetHash();
      expect(streetHash1).toBe(streetHash2);
    });
  });

  describe('comparison edge cases', () => {
    it('is() with different addresses returns false', () => {
      const normalizer = new Normalizer();
      const address1 = normalizer.parse('1234 Main St. NE, Minneapolis, MN 55401');
      const address2 = normalizer.parse('5678 Oak St. NW, St Paul, MN 55102');

      expect(address1).not.toBeNull();
      expect(address2).not.toBeNull();

      expect(address1!.is(address2!)).toBe(false);
      expect(address1!.is(address2!, true)).toBe(false);
    });

    it('isSameStreet() with different streets returns false', () => {
      const normalizer = new Normalizer();
      const address1 = normalizer.parse('1234 Main St. NE, Minneapolis, MN 55401');
      const address2 = normalizer.parse('1234 Oak St. NW, Minneapolis, MN 55401');

      expect(address1).not.toBeNull();
      expect(address2).not.toBeNull();

      expect(address1!.isSameStreet(address2!)).toBe(false);
    });
  });
});
