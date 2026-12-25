/// <reference types="vite/client" />
import { expect, it } from "vitest";

/*
 * Solid writes a true boolean attribute as "" and leaves out a false one, so a class such as
 * `data-[wait=true]:bg-destructive` never applies to `data-wait={waiting()}`. Style it with
 * `data-wait:`, or write the attribute as a string.
 */
const sources = import.meta.glob<string>(["../components/*.tsx", "../lib/*.tsx"], {
  query: "?raw",
  import: "default",
  eager: true,
});
// label.tsx styles a group whose owner writes data-disabled="true"; table.tsx writes both as strings.
const known = new Set(["../components/label.tsx", "../components/table.tsx"]);

it("no component styles a boolean data attribute by the value true or false", () => {
  const found = Object.entries(sources).flatMap(([file, text]) =>
    known.has(file) || file.includes(".test.")
      ? []
      : [...text.matchAll(/data-\[([a-z-]+)=(?:true|false)\]/g)]
          .filter(([, attr]) => !new RegExp(`data-${attr}=(?:"|\\{[^}]*"true")`).test(text))
          .map(([match]) => `${file}: ${match}`),
  );
  expect(found).toEqual([]);
});
