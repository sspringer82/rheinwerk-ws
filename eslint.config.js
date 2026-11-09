import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['.claude/**/*.mjs'], languageOptions: { globals: globals.node } },
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  {
    files: [
      'server/**/*.ts',
      'mcp/**/*.ts',
      'scripts/**/*.mjs',
      'shared/**/*.ts',
      'test/**/*.ts',
      '*.config.{js,ts}',
      '.claude/hooks/**/*.mjs',
      '_claude/hooks/**/*.mjs',
    ],
    languageOptions: { globals: globals.node },
  },
);
