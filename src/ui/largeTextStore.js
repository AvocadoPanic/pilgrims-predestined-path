/* Skeleton for the RED step: the exports exist and answer wrongly, so the tests fail on their assertions. */
export const LARGE_KEY = 'ppp:large';
export function createLargeTextStore() {
  return { readLarge: () => false, writeLarge: () => {} };
}
