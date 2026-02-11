import { describe, it, expect } from 'vitest';
import { SimpleAddress, AddressNotNormalizedError } from '../src/index.js';

describe('SimpleAddress', () => {
  describe('hashing', () => {
    it('generates correct hashes for normalized-format input', () => {
      // NOTE: this is the normalized version of the address used in AddressTest
      const address = new SimpleAddress('1234 Main St NE', null, 'Minneapolis', 'MN', '55401');

      expect(address.getHash()).toBe('9bdbf17a475a0129c0546fc210ef46cb914338d0');
      expect(address.getFullHash()).toBe('c4ced80b9489911b4a66712470833242597aa032');
    });

    it('hashFromParts produces same result as instance', () => {
      const address = new SimpleAddress('1234 Main St NE', null, 'Minneapolis', 'MN', '55401');

      expect(address.getHash()).toBe(
        SimpleAddress.hashFromParts('1234 Main St NE', null, 'Minneapolis', 'MN', '55401')
      );
    });

    it('fullHashFromParts produces same result as instance', () => {
      const address = new SimpleAddress('1234 Main St NE', null, 'Minneapolis', 'MN', '55401');

      expect(address.getFullHash()).toBe(
        SimpleAddress.fullHashFromParts('1234 Main St NE', null, 'Minneapolis', 'MN', '55401')
      );
    });
  });

  describe('street hash', () => {
    it('throws AddressNotNormalizedError on getStreetHash', () => {
      const address = new SimpleAddress('1234 Main St NE', null, 'Minneapolis', 'MN', '55401');

      expect(() => address.getStreetHash()).toThrow(AddressNotNormalizedError);
      expect(() => address.getStreetHash()).toThrow('Address is not normalized and cannot hash the street.');
    });
  });

  describe('toString', () => {
    it('combines address1 and address2 when both provided', () => {
      const address = new SimpleAddress('1234 Main St', 'Apt 101', 'Minneapolis', 'MN', '55401');

      expect(address.toString()).toBe('1234 Main St Apt 101, Minneapolis, MN 55401');
    });

    it('uses only address1 when address2 is null', () => {
      const address = new SimpleAddress('1234 Main St', null, 'Minneapolis', 'MN', '55401');

      expect(address.toString()).toBe('1234 Main St, Minneapolis, MN 55401');
    });

    it('handles null postal code', () => {
      const address = new SimpleAddress('1234 Main St', null, 'Minneapolis', 'MN', null);

      expect(address.toString()).toBe('1234 Main St, Minneapolis, MN');
    });
  });
});
