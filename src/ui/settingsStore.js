/* Interface only until the tests below it pass (06-19 Task 2 RED). */
export const SOUND_KEY = 'ppp:sound';

export function createSettingsStore() {
  return { readMuted: () => false, writeMuted: () => {} };
}
