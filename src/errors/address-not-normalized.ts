/**
 * Error thrown when attempting operations that require a normalized address
 * on an address that has not been normalized.
 */
export class AddressNotNormalizedError extends Error {
  constructor(message: string = 'Address is not normalized') {
    super(message);
    this.name = 'AddressNotNormalizedError';
    Object.setPrototypeOf(this, AddressNotNormalizedError.prototype);
  }
}
