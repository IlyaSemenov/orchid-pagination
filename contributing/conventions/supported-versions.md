# Supported versions

- Declare the minimum versions of Node.js and Bun in `engines` of `package.json` and in the Install section of `README.md`.
- Use only the APIs of the minimum Node.js version of `engines`, or check that the runtime has a newer one before calling it: tsdown builds for that version and lowers newer syntax but not newer APIs.
- Do not test the minimum versions of the runtimes: CI runs the versions of `mise.toml`.
- Keep in `devDependencies` the two versions of TypeScript that the package test type-checks its consumers with: `typescript` 6, which ESLint and tsdown use too, and `@typescript/native` 7.
- Declare the minimum version of Orchid ORM in `peerDependencies`; the tests run with the version of `devDependencies`.
  After updating it, check the code that relies on the internals of Orchid ORM, such as `src/query/ref.ts`, and update the version in its comments.
