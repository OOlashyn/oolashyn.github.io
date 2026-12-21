// Linting for the conventions in AGENTS.md. Formatting is Oxfmt's job (.oxfmtrc.json).
import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    // ESLint doesn't read .gitignore. .claude/ holds agent worktrees (full copies of the repo),
    // which the main checkout would otherwise lint against its own tsconfig.
    ignores: ['dist/', '.astro/', 'node_modules/', 'public/', 'src/content/', '.claude/'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    // Everything runs on Node at build time (config, scripts, endpoints, .astro frontmatter and
    // templates) except the <script> blocks below
    languageOptions: {
      globals: globals.node,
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
    // They run in the browser: browser globals only, and Node's are refused by name, because
    // no-undef is off for TypeScript and astro check's types include Node's.
    files: ['**/*.astro/*.ts'],
    ...tseslint.configs.disableTypeChecked,
    languageOptions: {
      ...tseslint.configs.disableTypeChecked.languageOptions,
      globals: globals.browser,
    },
    rules: {
      ...tseslint.configs.disableTypeChecked.rules,
      '@typescript-eslint/explicit-function-return-type': 'off',
      'no-restricted-globals': [
        'error',
        ...['process', 'Buffer', 'require', 'module', '__dirname', '__filename', 'global'].map(
          (name) => ({ name, message: `${name} is Node-only: this script runs in the browser.` }),
        ),
      ],
    },
  },
);
