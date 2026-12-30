import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import importPlugin from 'eslint-plugin-import';

// Barrel da ui (docs/padroes.md §5): de fora, pelo index.ts; de dentro, pelo arquivo
const BARREL_DA_UI = { group: ['**/ui/*', '!**/ui/index.ts'], message: "Importe as peças da ui pelo barrel: '../ui/index.ts' (docs/padroes.md §5)." };
// A engine não conhece a interface (docs/padroes.md §1)
const INTERFACE = {
  group: ['react', 'react-dom', 'three', '@react-three/*', '**/components/**', '**/hooks/**'],
  message: 'A engine (src/game) não importa nada da interface (docs/padroes.md §1).',
};

export default tseslint.config(
  { ignores: ['dist', 'coverage'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh, import: importPlugin },
    settings: {
      'import/parsers': { '@typescript-eslint/parser': ['.ts', '.tsx'] },
      'import/resolver': { node: { extensions: ['.ts', '.tsx'] } },
    },
    rules: {
      // Só as regras clássicas: as do React Compiler acusam mutações normais no react-three-fiber
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      // Camadas da engine: nenhum ciclo de import (docs/padroes.md §3)
      'import/no-cycle': 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/components/ui/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: [BARREL_DA_UI] }] },
  },
  {
    files: ['src/game/**/*.ts'],
    ignores: ['src/game/__tests__/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [INTERFACE] }],
      'no-restricted-globals': ['error', 'window', 'document', 'localStorage'],
      // Sorteio só pelo aleatorio.ts, para a semente repetir a partida (docs/padroes.md §2)
      'no-restricted-properties': ['error', { object: 'Math', property: 'random', message: 'Use sortear/entre/escolher do aleatorio.ts.' }],
    },
  },
  {
    // Tabelas de modelos (tipo → componente): o fast refresh recarrega a página, e tudo bem
    files: ['src/components/cena/modelos/**', 'src/components/cena/Miniaturas.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    files: ['src/components/ui/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['./index.ts', './index'], message: "Dentro da ui, importe pelo arquivo ('./Moldura.tsx'): pelo index.ts vira ciclo." },
          ],
        },
      ],
    },
  },
);
