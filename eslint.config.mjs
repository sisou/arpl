import oclif from 'eslint-config-oclif'

const config = [
  {ignores: ['lib/']},
  ...oclif,
  {
    rules: {
      // JSON-RPC responses contain null values
      '@typescript-eslint/no-restricted-types': 'off',
      // `||` and `??` behave differently for empty strings and 0, keep the existing semantics
      '@typescript-eslint/prefer-nullish-coalescing': 'off',
      // Compiled to CommonJS, where imports are resolved without file extensions
      'n/file-extension-in-import': 'off',
      // TODO comments are used to track planned work
      'no-warning-comments': 'off',
      // Boolean variables don't need an is/has/... prefix
      'unicorn/consistent-boolean-name': 'off',
      // Key order is significant, e.g. for positional args and table columns
      'perfectionist/sort-objects': 'off',
      // Conflicts with perfectionist/sort-classes
      'unicorn/consistent-class-member-order': 'off',
      // `Number()` and `parseInt()`/`parseFloat()` parse differently, keep the existing semantics
      'unicorn/prefer-number-coercion': 'off',
    },
  },
]

export default config
