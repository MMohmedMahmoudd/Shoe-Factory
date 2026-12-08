import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import unusedImports from 'eslint-plugin-unused-imports';
import eslintConfigPrettier from 'eslint-config-prettier';

export default defineConfig([
    ...nextVitals,
    ...nextTs,
    globalIgnores(['.next/**', 'next-env.d.ts', 'node_modules/**', 'design/**', '.open-next/**', '.wrangler/**']),
    {
        plugins: { 'unused-imports': unusedImports },
        rules: {
            '@typescript-eslint/no-explicit-any': 'error',
            '@typescript-eslint/consistent-type-imports': [
                'error',
                { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
            ],
            'unused-imports/no-unused-imports': 'error',
            'prefer-const': 'error',
        },
    },
    // Prettier owns formatting. Must be last.
    eslintConfigPrettier,
]);
