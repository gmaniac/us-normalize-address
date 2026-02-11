# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2025-02-11

### Fixed

- **Unit regex empty alternative**: Removed empty alternative in unit regex that was incorrectly capturing city names as unit numbers (e.g., `350 5th Ave, New York, NY` was being parsed as `350 5th Ave #New, York, NY`)

- **Dotted directional ordering**: Fixed parsing of dotted directionals like `S.W.` and `N.E.` by sorting regex alternatives longest-first and stripping dots before normalization lookup

- **Comma-less multi-word cities**: Added scoring heuristic and retry mechanism to correctly parse addresses without commas that have multi-word city names (e.g., `100 Main St Salt Lake City UT` now correctly parses as `100 Main St, Salt Lake City, UT`)

### Added

- Comprehensive test coverage for bug fixes (76 total tests, 99.46% coverage)
- CI workflow for Node.js 18, 20, and 22

## [1.0.0] - 2025-02-11

### Added

- Initial TypeScript port from [zerodahero/address-normalization](https://github.com/zerodahero/address-normalization)
- `Normalizer` class for parsing and normalizing US addresses
- `Address` class with hashing capabilities (`getHash`, `getFullHash`, `getStreetHash`)
- `SimpleAddress` class for hashing non-normalized addresses
- Convenience functions `parseAddress` and `parseAddressFromComponents`
- Support for ESM and CommonJS
- Full TypeScript type definitions
- Configurable lookup tables for directionals, state codes, and street types
