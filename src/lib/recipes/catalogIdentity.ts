import identities from "@/data/recipe-cards/catalog-identities.json";
import { recipeTitleKey } from "@/lib/recipes/card";

// Catalogue identities (the nutritionist's 27 recipes, ids «nutri-…», in src/data/nutritionist-recipes.json):
// the same rows the migration inserts into public.recipes with origin «catalog». Exact title match
// only. The other catalogue recipes (titles taken from recipe websites) have no identity yet.
// Read from a copy with only those 27 (catalog-identities.json, checked against the catalogue in
// tests/client-bundle.test.cjs), so the dish card does not bring the whole catalogue (~280 kB).
export type CatalogRecipeIdentity = { catalogKey: string; title: string; meal: "lunch" | "dinner" };

export function findCatalogRecipeIdentity(title: string): CatalogRecipeIdentity | null {
  const key = recipeTitleKey(title);
  if (!key) return null;
  const recipe = identities.recipes.find((candidate) => recipeTitleKey(candidate.name) === key);
  return recipe ? { catalogKey: recipe.id, title: recipe.name, meal: recipe.slot === "dinner" ? "dinner" : "lunch" } : null;
}
