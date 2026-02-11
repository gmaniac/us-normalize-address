import { describe, it, expect } from 'vitest';
import { ucwords, ucfirst } from '../src/utils/string.js';
import { sha1 } from '../src/utils/hash.js';

describe('String utilities', () => {
  describe('ucwords', () => {
    it('capitalizes first letter of each word', () => {
      expect(ucwords('hello world')).toBe('Hello World');
      expect(ucwords('the quick brown fox')).toBe('The Quick Brown Fox');
    });

    it('handles single words', () => {
      expect(ucwords('hello')).toBe('Hello');
    });

    it('handles already capitalized words', () => {
      expect(ucwords('HELLO WORLD')).toBe('HELLO WORLD');
    });

    it('handles mixed case', () => {
      expect(ucwords('hELLO wORLD')).toBe('HELLO WORLD');
    });

    it('handles empty string', () => {
      expect(ucwords('')).toBe('');
    });

    it('handles numbers and special characters', () => {
      expect(ucwords('123 main st')).toBe('123 Main St');
      expect(ucwords('main-street')).toBe('Main-Street');
    });
  });

  describe('ucfirst', () => {
    it('capitalizes first letter and lowercases rest', () => {
      expect(ucfirst('HELLO')).toBe('Hello');
      expect(ucfirst('hELLO')).toBe('Hello');
    });

    it('handles single character', () => {
      expect(ucfirst('a')).toBe('A');
      expect(ucfirst('A')).toBe('A');
    });

    it('handles empty string', () => {
      expect(ucfirst('')).toBe('');
    });

    it('handles already correct case', () => {
      expect(ucfirst('Hello')).toBe('Hello');
    });

    it('handles numbers at start', () => {
      expect(ucfirst('123abc')).toBe('123abc');
    });
  });
});

describe('Hash utilities', () => {
  describe('sha1', () => {
    it('generates consistent SHA1 hashes', () => {
      const hash1 = sha1('test');
      const hash2 = sha1('test');

      expect(hash1).toBe(hash2);
      expect(hash1).toBe('a94a8fe5ccb19ba61c4c0873d391e987982fbbd3');
    });

    it('generates different hashes for different inputs', () => {
      const hash1 = sha1('test1');
      const hash2 = sha1('test2');

      expect(hash1).not.toBe(hash2);
    });

    it('handles empty string', () => {
      const hash = sha1('');
      expect(hash).toBe('da39a3ee5e6b4b0d3255bfef95601890afd80709');
    });

    it('returns lowercase hex string', () => {
      const hash = sha1('test');
      expect(hash).toMatch(/^[a-f0-9]{40}$/);
    });
  });
});
