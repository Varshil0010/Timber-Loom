import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "admin/**",
  ]),
  {
    // All imagery in this project is local SVG placeholder art (no remote
    // or raster sources yet), and the hero slider needs <picture>-based art
    // direction, which next/image does not support. Optimization wins from
    // next/image would be zero today; revisit when real photos land.
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
]);

export default eslintConfig;
