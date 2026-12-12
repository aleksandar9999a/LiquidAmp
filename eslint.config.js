const { defineConfig } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')


module.exports = defineConfig([
  expoConfig,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'no-type-imports' }],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'SwitchStatement',
          message: 'switch is forbidden. Use if / else if or a lookup record.',
        },
        {
          selector: "UnaryExpression[operator='void']",
          message: 'Do not use the void operator.',
        },
        {
          selector: 'JSXAttribute > JSXExpressionContainer > ArrowFunctionExpression',
          message: 'Do not write a function inline in JSX. Pass a named function.',
        },
        {
          selector: 'JSXAttribute > JSXExpressionContainer > FunctionExpression',
          message: 'Do not write a function inline in JSX. Pass a named function.',
        },
      ],
    },
  },
  {
    files: ['src/**/presentation/**/*.{ts,tsx}'],
    ignores: ['**/*.test.ts', '**/*.test.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/data/dataSources/**'],
              message: 'Presentation reads module state through a service.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.test.ts', '**/*.test.tsx'],
    languageOptions: {
      globals: {
        afterEach: 'readonly',
        beforeEach: 'readonly',
        describe: 'readonly',
        expect: 'readonly',
        it: 'readonly',
        jest: 'readonly',
      },
    },
  },
])
