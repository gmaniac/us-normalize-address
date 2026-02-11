/**
 * Capitalizes the first letter of each word in a string.
 * Equivalent to PHP's ucwords() function.
 */
export function ucwords(str: string): string {
  return str.replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Capitalizes the first letter of a string.
 * Equivalent to PHP's ucfirst() function.
 */
export function ucfirst(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}
