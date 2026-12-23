# Package tests on the sources

The tests in `tests/` import the package by its name, `orchid-pagination`, and `paths` of `tests/tsconfig.json` resolves the name to `src/`:

```json
{
  "compilerOptions": {
    "paths": {
      "orchid-pagination": ["../src"]
    }
  }
}
```

So the tests see only what `src/index.ts` exports and run without a build.
The package test, `tests/package/consumer.package-test.ts`, which the `test:package` script runs after the build, checks the packed package instead, in a consumer project that type-checks and runs the fixtures as ESM and CommonJS.
It also checks that a consumer can emit declarations that other modules can use.
publint and attw of the build check `package.json` and the resolution of the declarations.

The alternatives:

- All tests of `tests/` on the built package through its real `exports` would check the consumer view without a test of its own.
  But they would need a fresh build before every run, and without one the name resolves to a stale `dist`.
