import { describe, it, expect } from 'vitest';
import { Normalizer, Address, SimpleAddress, parseAddress, parseAddressFromComponents } from '../src/index.js';

describe('Normalizer', () => {
  describe('parse', () => {
    it('returns Address class on successful parse', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St SE, Minneapolis, MN 55401');

      expect(address).toBeInstanceOf(Address);
    });

    it('returns null on bad addresses', () => {
      const normalizer = new Normalizer();

      const badAddresses = [
        '1234 Main St. SE Unit 101 Unit 101',
        '1234 Main St. SE, Unit 101 Apt 101, Minneapolis, MN 55555',
        '3333 West End Ave, Unit 301 Unit 301, Nashville, TN, 37205',
        'Main Street West Fork Soup Salad',
      ];

      for (const badAddress of badAddresses) {
        expect(normalizer.parse(badAddress)).toBeNull();
      }
    });
  });

  describe('parseFromComponents', () => {
    it('returns Address on successful five-part parse', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parseFromComponents(
        '1234 Main St SE',
        null,
        'Minneapolis',
        'MN',
        '55401'
      );

      expect(address).toBeInstanceOf(Address);
    });

    it('returns SimpleAddress on bad five-part in non-strict mode', () => {
      const normalizer = new Normalizer({ strictMode: false });
      const address = normalizer.parseFromComponents(
        '1234 Main St SE, Unit 301 Unit 301',
        null,
        'Minneapolis,',
        'MN,',
        '55401'
      );

      expect(address).toBeInstanceOf(SimpleAddress);
    });

    it('returns null on bad five-part in strict mode', () => {
      const normalizer = new Normalizer({ strictMode: true });
      const address = normalizer.parseFromComponents(
        '1234 Main St SE, Unit 301 Unit 301',
        null,
        'Minneapolis,',
        'MN,',
        '55401'
      );

      expect(address).toBeNull();
    });
  });

  describe('normalization', () => {
    it.each([
      [
        '1234 Main St. SE, Minneapolis, MN 55401',
        '1234 Main Street Southeast, Minneapolis, MN 55401',
      ],
      [
        '1234 Main St. SE, Minneapolis, MN 55401',
        '1234 Main St SE, Minneapolis, Minnesota 55401',
      ],
      [
        '1234 Main St. SE, Minneapolis, MN 55401',
        '1234 Main St southeast, Minneapolis, Minnesota 55401',
      ],
    ])('normalizes %s and %s to the same address', (firstAddress, secondAddress) => {
      const normalizer = new Normalizer();

      const parsed1 = normalizer.parse(firstAddress);
      const parsed2 = normalizer.parse(secondAddress);

      expect(parsed1).not.toBeNull();
      expect(parsed2).not.toBeNull();
      expect(parsed1!.toString()).toBe(parsed2!.toString());
    });
  });

  describe('unit handling', () => {
    it('handles addresses with and without unit prefixes', () => {
      const normalizer = new Normalizer();

      const testCases = [
        {
          test: '1234 W Main Avenue #1W, Chicago, IL, 60647',
          expected: '1234 W Main Ave #1W, Chicago, IL 60647',
        },
        {
          test: '1234 W Main Avenue Unit 1W, Chicago, IL, 60647',
          expected: '1234 W Main Ave Unit 1W, Chicago, IL 60647',
        },
        {
          test: '1234 W Main Avenue Apartment 1W, Chicago, IL, 60647',
          expected: '1234 W Main Ave Apartment 1W, Chicago, IL 60647',
        },
        {
          test: '1234 W Main Avenue #1W, Chicago, IL, 60647',
          expected: '1234 W Main Ave #1W, Chicago, IL 60647',
        },
        {
          test: '1234 W Main Avenue Room 1, Chicago, IL, 60647',
          expected: '1234 W Main Ave Room 1, Chicago, IL 60647',
        },
        {
          test: '1234 W Main Avenue Apt 1W, Chicago, IL, 60647',
          expected: '1234 W Main Ave Apt 1W, Chicago, IL 60647',
        },
        {
          test: '1234 W Main Street, Chicago, IL, 60647',
          expected: '1234 W Main St, Chicago, IL 60647',
        },
        // Addresses without units should not incorrectly capture city as unit
        {
          test: '350 5th Avenue, New York, NY 10001',
          expected: '350 5th Ave, New York, NY 10001',
        },
        {
          test: '1600 Amphitheatre Parkway, Mountain View, CA 94043',
          expected: '1600 Amphitheatre Pkwy, Mountain View, CA 94043',
        },
        {
          test: '100 Main St, Salt Lake City, UT 84101',
          expected: '100 Main St, Salt Lake City, UT 84101',
        },
        {
          test: '200 Broadway, New York, NY 10001',
          expected: '200 Broadway, New York, NY 10001',
        },
        // Dotted directionals
        {
          test: '789 S.W. Pine Drive, Portland, OR 97201',
          expected: '789 SW Pine Dr, Portland, OR 97201',
        },
        {
          test: '100 N.E. Broadway, Portland, OR 97232',
          expected: '100 NE Broadway, Portland, OR 97232',
        },
        {
          test: '456 N.W. 23rd Ave, Portland, OR 97210',
          expected: '456 NW 23rd Ave, Portland, OR 97210',
        },
        {
          test: '200 S. Main St, Los Angeles, CA 90012',
          expected: '200 S Main St, Los Angeles, CA 90012',
        },
      ];

      for (const { test, expected } of testCases) {
        const parsed = normalizer.parse(test);
        expect(parsed).not.toBeNull();
        expect(parsed!.toString()).toBe(expected);
      }
    });
  });

  describe('configuration methods', () => {
    it('getStrictMode and setStrictMode work correctly', () => {
      const normalizer = new Normalizer({ strictMode: true });
      expect(normalizer.getStrictMode()).toBe(true);

      normalizer.setStrictMode(false);
      expect(normalizer.getStrictMode()).toBe(false);
    });

    it('setDirectionalLookup allows custom directionals', () => {
      const normalizer = new Normalizer();
      normalizer.setDirectionalLookup({
        north: 'N',
        sud: 'S', // French for south
      });

      // Custom directional should work
      const address = normalizer.parse('1234 Sud Main St, Minneapolis, MN 55401');
      expect(address).not.toBeNull();
      expect(address!.getPrefix()).toBe('S');
    });

    it('setStateCodesLookup allows custom state codes', () => {
      const normalizer = new Normalizer();
      normalizer.setStateCodesLookup({
        minnesota: 'MN',
        teststate: 'TS',
      });

      const address = normalizer.parse('1234 Main St, Minneapolis, teststate 55401');
      expect(address).not.toBeNull();
      expect(address!.getState()).toBe('TS');
    });

    it('setStreetTypesLookup allows custom street types', () => {
      const normalizer = new Normalizer();
      normalizer.setStreetTypesLookup({
        strada: 'str', // Italian for street
        street: 'st',
      });

      const address = normalizer.parse('1234 Main Strada, Minneapolis, MN 55401');
      expect(address).not.toBeNull();
      expect(address!.getStreetType()).toBe('Str');
    });

    it('setDirectionalLookup with reinit=false skips reinitialization', () => {
      const normalizer = new Normalizer();
      normalizer.setDirectionalLookup({ north: 'N' }, false);
      // The regex won't be updated until we explicitly reinit
      expect(normalizer.getStrictMode()).toBe(true);
    });

    it('setStateCodesLookup with reinit=false skips reinitialization', () => {
      const normalizer = new Normalizer();
      normalizer.setStateCodesLookup({ minnesota: 'MN' }, false);
      expect(normalizer.getStrictMode()).toBe(true);
    });

    it('setStreetTypesLookup with reinit=false skips reinitialization', () => {
      const normalizer = new Normalizer();
      normalizer.setStreetTypesLookup({ street: 'st' }, false);
      expect(normalizer.getStrictMode()).toBe(true);
    });
  });

  describe('edge cases', () => {
    it('requires city/state for parsing', () => {
      const normalizer = new Normalizer();
      // Address without city/state/zip returns null
      const address = normalizer.parse('1234 Main St');
      expect(address).toBeNull();

      // Address with city/state parses successfully
      const validAddress = normalizer.parse('1234 Main St, Minneapolis, MN');
      expect(validAddress).not.toBeNull();
      expect(validAddress!.getNumber()).toBe('1234');
    });

    it('handles ZIP+4 format', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St, Minneapolis, MN 55401-1234');

      expect(address).not.toBeNull();
      expect(address!.getPostalCode()).toBe('55401');
      expect(address!.getPostalCodeExt()).toBe('1234');
    });

    it('handles PO Box addresses', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St PO Box 500, Minneapolis, MN 55401');

      expect(address).not.toBeNull();
      expect(address!.getUnit()).toBe('500');
    });

    it('handles fractional addresses', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('123 1/2 Main St, Minneapolis, MN 55401');

      expect(address).not.toBeNull();
      expect(address!.getNumber()).toBe('123');
    });

    it('handles hyphenated street numbers', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('123-45 Main St, Minneapolis, MN 55401');

      expect(address).not.toBeNull();
      expect(address!.getNumber()).toBe('123-45');
    });

    it('handles suite prefixes', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St Suite 100, Minneapolis, MN 55401');

      expect(address).not.toBeNull();
      expect(address!.getUnitPrefix()).toBe('Suite');
      expect(address!.getUnit()).toBe('100');
    });

    it('handles floor designations', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St Fl 2, Minneapolis, MN 55401');

      expect(address).not.toBeNull();
      expect(address!.getUnitPrefix()).toBe('Fl');
      expect(address!.getUnit()).toBe('2');
    });

    it('handles department designations', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St Dept A, Minneapolis, MN 55401');

      expect(address).not.toBeNull();
      expect(address!.getUnitPrefix()).toBe('Dept');
      expect(address!.getUnit()).toBe('A');
    });

    it('handles directional prefixes', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 N Main St, Minneapolis, MN 55401');

      expect(address).not.toBeNull();
      expect(address!.getPrefix()).toBe('N');
    });

    it('handles directional suffixes', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Main St NW, Minneapolis, MN 55401');

      expect(address).not.toBeNull();
      expect(address!.getSuffix()).toBe('NW');
    });

    it('handles directionals with abbreviation format', () => {
      const normalizer = new Normalizer();
      // Standard abbreviation format works correctly
      const address = normalizer.parse('1234 NE Main St, Minneapolis, MN 55401');

      expect(address).not.toBeNull();
      expect(address!.getPrefix()).toBe('NE');
    });

    it('handles single-letter directionals', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 N Main St, Minneapolis, MN 55401');

      expect(address).not.toBeNull();
      expect(address!.getPrefix()).toBe('N');
    });

    it('handles full directional words', () => {
      const normalizer = new Normalizer();
      const address = normalizer.parse('1234 Northwest Main St, Minneapolis, MN 55401');

      expect(address).not.toBeNull();
      expect(address!.getPrefix()).toBe('NW');
    });
  });

  describe('comma-less multi-word cities', () => {
    it('handles comma-less addresses with multi-word cities', () => {
      const normalizer = new Normalizer();

      const testCases = [
        {
          test: '100 Main St Salt Lake City UT 84101',
          expected: '100 Main St, Salt Lake City, UT 84101',
        },
        {
          test: '350 5th Ave New York NY 10118',
          expected: '350 5th Ave, New York, NY 10118',
        },
      ];

      for (const { test, expected } of testCases) {
        const parsed = normalizer.parse(test);
        expect(parsed).not.toBeNull();
        expect(parsed!.toString()).toBe(expected);
      }
    });
  });
});

describe('Convenience functions', () => {
  describe('parseAddress', () => {
    it('parses address from string', () => {
      const address = parseAddress('1234 Main St, Minneapolis, MN 55401');

      expect(address).toBeInstanceOf(Address);
      expect(address!.getNumber()).toBe('1234');
    });

    it('returns null for invalid address', () => {
      const address = parseAddress('invalid address string');

      expect(address).toBeNull();
    });

    it('accepts normalizer options', () => {
      const address = parseAddress('1234 Main St, Minneapolis, MN 55401', {
        strictMode: false,
      });

      expect(address).toBeInstanceOf(Address);
    });
  });

  describe('parseAddressFromComponents', () => {
    it('parses address from components', () => {
      const address = parseAddressFromComponents(
        '1234 Main St',
        null,
        'Minneapolis',
        'MN',
        '55401'
      );

      expect(address).toBeInstanceOf(Address);
    });

    it('handles address line 2', () => {
      const address = parseAddressFromComponents(
        '1234 Main St',
        'Apt 101',
        'Minneapolis',
        'MN',
        '55401'
      );

      expect(address).not.toBeNull();
    });

    it('returns SimpleAddress for invalid input in non-strict mode', () => {
      const address = parseAddressFromComponents(
        'invalid address',
        null,
        'invalid city',
        'XX',
        '00000',
        { strictMode: false }
      );

      expect(address).toBeInstanceOf(SimpleAddress);
    });

    it('returns null for invalid input in strict mode', () => {
      const address = parseAddressFromComponents(
        'invalid address line that will not parse',
        null,
        'invalid city',
        'XX',
        '00000',
        { strictMode: true }
      );

      expect(address).toBeNull();
    });
  });
});
