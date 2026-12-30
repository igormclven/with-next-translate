import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const localeCodes = ["en", "ca", "es", "ar", "he"] as const;
const namespaces = ["common", "home", "playground", "guide"] as const;

function load(locale: string, namespace: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(root, "locales", locale, `${namespace}.json`), "utf8"));
}

function flatten(value: Record<string, unknown>, prefix = ""): Record<string, string> {
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, item]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      if (typeof item === "string") return [[path, item]];
      if (item && typeof item === "object") {
        return Object.entries(flatten(item as Record<string, unknown>, path));
      }
      return [];
    }),
  );
}

function placeholders(value: string): string[] {
  return [...value.matchAll(/{{\s*([^}]+?)\s*}}/g)].map((match) => match[1]).sort();
}

describe("translation catalogs", () => {
  for (const namespace of namespaces) {
    it(`keeps ${namespace} keys aligned across all locales`, () => {
      const english = flatten(load("en", namespace));
      const baseKeys = Object.keys(english)
        .filter((key) => !key.startsWith("items_"))
        .sort();

      for (const locale of localeCodes) {
        const translated = flatten(load(locale, namespace));
        const translatedBaseKeys = Object.keys(translated)
          .filter((key) => !key.startsWith("items_"))
          .sort();

        expect(translatedBaseKeys, `${locale}/${namespace}`).toEqual(baseKeys);
        for (const [key, value] of Object.entries(translated)) {
          expect(value.trim(), `${locale}/${namespace}:${key}`).not.toBe("");
          if (!key.startsWith("items_")) {
            expect(placeholders(value), `${locale}/${namespace}:${key}`).toEqual(
              placeholders(english[key]),
            );
          }
        }
      }
    });
  }

  it("provides the required plural fallback in every locale", () => {
    for (const locale of localeCodes) {
      const messages = load(locale, "playground");
      expect(messages).toHaveProperty("items");
      expect(messages).toHaveProperty("items_other");
    }
  });
});
