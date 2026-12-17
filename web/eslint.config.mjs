import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const dbImports = {
  group: ["**/server/db", "**/server/db/**"],
  message: "DB는 src/server 안에서만 접근한다. server/services를 거친다.",
};

const serviceImports = {
  group: ["**/server/services", "**/server/services/**"],
  message: "화면 부품에서는 서버 코드를 가져다 쓰지 않는다.",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/server/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [dbImports] }],
    },
  },
  {
    files: ["src/components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [dbImports, serviceImports] },
      ],
    },
  },
  {
    // server-only는 그 줄이 있는 파일만 보호하므로, 빠뜨리면 린트에서 잡는다.
    files: ["src/server/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "Program:not(:has(ImportDeclaration[source.value='server-only']))",
          message: 'src/server의 모든 파일은 import "server-only"; 로 시작한다.',
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
