import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import eslintConfigPrettier from 'eslint-config-prettier';

const eslintConfig = defineConfig([
  // Default ignores of eslint-config-next.
  globalIgnores([
    '.next/**',
    'out/**',
    'drizzle/**',
    'build/**',
    'node_modules/**',
    'next-env.d.ts',
    // Tooling generado por el agente "modernize"
    '.github/modernize/**',
  ]),
  ...nextVitals,
  ...nextTs,
  {
    settings: {
      react: {
        // 'detect' se apoya en context.getFilename(), eliminado en ESLint 10
        // y no soportado por eslint-plugin-react 7.37.
        version: '19.3',
      },
    },
  },
  eslintConfigPrettier,
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    rules: {
      'react/display-name': 'off',
      'react/react-in-jsx-scope': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',

      'react/jsx-curly-brace-presence': [
        'warn',
        { props: 'always', children: 'never' },
      ],

      // 1. Comillas simples obligatorias
      quotes: ['error', 'single', { avoidEscape: true }],

      // 2. Línea en blanco al final del archivo
      'eol-last': ['error', 'always'],

      // 3. Coma final obligatoria
      'comma-dangle': ['error', 'always-multiline'],

      // 4. Punto y coma obligatorio
      semi: ['error', 'always'],
    },
  },
]);

export default eslintConfig;
