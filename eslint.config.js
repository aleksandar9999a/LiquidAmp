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
          selector: "BinaryExpression[operator='==='] > Identifier[name='undefined']",
          message: 'Check presence with if (value) or if (!value). Keep === undefined only when 0, an empty string, or false is a real value, and say why on the line above.',
        },
        {
          selector: "BinaryExpression[operator='!=='] > Identifier[name='undefined']",
          message: 'Check presence with if (value) or if (!value). Keep !== undefined only when 0, an empty string, or false is a real value, and say why on the line above.',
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
    files: [
      'src/**/presentation/components/**/*.{ts,tsx}',
      'src/**/presentation/screens/**/*.{ts,tsx}',
    ],
    ignores: ['**/*.test.ts', '**/*.test.tsx', '**/use*.ts', '**/use*.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/data/dataSources/**', '**/domain/services/**'],
              message: 'A component or a screen reads a service through a hook.',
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
