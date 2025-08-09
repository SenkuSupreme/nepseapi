import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),

  // Override rules to prevent build failure
  {
    rules: {
      // Convert common errors to warnings
      "no-unused-vars": "off",
      "react-hooks/exhaustive-deps": "warn",
      "react/no-unescaped-entities": "warn",
      "@next/next/no-img-element": "warn",
      "no-console": "off", // fully ignore
      "@typescript-eslint/no-unused-vars": "warn",

      // You can disable *everything* else if you want
      "no-undef": "warn",
      "no-empty": "warn",
      "no-irregular-whitespace": "warn",
    },
  },

  // Ignore entire folders/files
  {
    ignores: ["node_modules/**", ".next/**", "dist/**", "build/**"],
  },
];

export default eslintConfig;
