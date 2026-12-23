import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
export default [
  { ignores: ['dist', 'node_modules'] },
  js.configs.recommended,
  { files: ['src/**/*.{js,jsx}'], languageOptions: { globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { react },
    rules: { 'react/jsx-uses-vars': 'error', 'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }], 'no-empty': ['error', { allowEmptyCatch: true }] } },
  { files: ['api/**/*.js'], languageOptions: { globals: globals.node }, rules: { 'no-unused-vars': ['error', { caughtErrors: 'none' }] } },
]
