import nextConfig from 'eslint-config-next'

// React 19 compiler rules flag intentional client-only/motion patterns in the
// existing storefront (mount-time feature detection and inline animated subcomponents).
const eslintConfig = [
  ...nextConfig,
  {
    rules: {
      'react-hooks/refs': 'off',
      'react-hooks/static-components': 'off',
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  {
    ignores: ['.next/**', 'node_modules/**'],
  },
]

export default eslintConfig
