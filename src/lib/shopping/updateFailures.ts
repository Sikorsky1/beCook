// Shopping updates whose AI call failed (or had no quota) in this session, by identity and week
// content: opening Compra again does not pay for the same failure; the user asks again with the
// button. Apart from @/lib/data/shopping because the identity provider (every page) clears it, and
// must not bring the shopping code and the recipe catalogue into every page.
export const failedShoppingUpdates = new Map<string, string>();

// Forgets those failures (another identity, or a fresh start in tests).
export function forgetShoppingUpdateFailures() {
  failedShoppingUpdates.clear();
}
