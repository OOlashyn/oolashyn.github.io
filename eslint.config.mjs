// Linting for the conventions in AGENTS.md. Formatting is Oxfmt's job (.oxfmtrc.json).
import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['dist/', '.astro/', 'node_modules/', 'public/', 'src/content/'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      'no-console': ['error', { allow: ['warn'] }],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^\\.\\./',
              message: "Use the '@/' alias for imports from another directory.",
            },
          ],
        },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  {
    // Command-line scripts report to the terminal
    files: ['scripts/**'],
    rules: {
      'no-console': 'off',
    },
  },
  {
    // .ts modules and .astro frontmatter: typed rules
    files: ['**/*.ts', '**/*.astro'],
    languageOptions: {
      parserOptions: {
        // astro-eslint-parser doesn't support projectService
        project: './tsconfig.json',
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: ['.astro'],
      },
    },
    rules: {
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        { allowExpressions: true, allowTypedFunctionExpressions: true },
      ],
      // `||` stays allowed for strings: an empty string falls back on purpose
      // (e.g. cardDescription || description)
      '@typescript-eslint/prefer-nullish-coalescing': [
        'error',
        { ignorePrimitives: { string: true } },
      ],
      '@typescript-eslint/prefer-optional-chain': 'error',
    },
  },
  {
    // <script> blocks in .astro files are linted as virtual "File.astro/N_N.ts" files that
    // TypeScript's project doesn't know, and is:inline ones are plain JavaScript.
    files: ['**/*.astro/*.ts'],
    ...tseslint.configs.disableTypeChecked,
    rules: {
      ...tseslint.configs.disableTypeChecked.rules,
      '@typescript-eslint/explicit-function-return-type': 'off',
    },
  },
);
